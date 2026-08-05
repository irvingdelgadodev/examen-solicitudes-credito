package com.examen.solicitudescredito.servicio.impl;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.examen.solicitudescredito.dto.SolicitanteActualizacionDto;
import com.examen.solicitudescredito.dto.SolicitanteDto;
import com.examen.solicitudescredito.dto.SolicitudActualizacionDto;
import com.examen.solicitudescredito.dto.SolicitudCreacionDto;
import com.examen.solicitudescredito.dto.SolicitudRespuestaDto;
import com.examen.solicitudescredito.excepcion.RecursoNoEncontradoException;
import com.examen.solicitudescredito.excepcion.ValidacionNegocioException;
import com.examen.solicitudescredito.mapeo.SolicitudMapper;
import com.examen.solicitudescredito.modelo.Auditoria;
import com.examen.solicitudescredito.modelo.Solicitante;
import com.examen.solicitudescredito.modelo.Solicitud;
import com.examen.solicitudescredito.modelo.TipoSolicitud;
import com.examen.solicitudescredito.repositorio.SolicitudRepositorio;
import com.examen.solicitudescredito.servicio.SolicitudService;

@Service
public class SolicitudServiceImpl implements SolicitudService {

    private static final Logger log = LoggerFactory.getLogger(SolicitudServiceImpl.class);

    private static final String USUARIO_SISTEMA = "sistema";
    private static final String MSG_INDIVIDUAL = "INDIVIDUAL requiere exactamente 1 solicitante.";
    private static final String MSG_GRUPAL = "GRUPAL requiere entre 1 y 3 solicitantes.";

    private final SolicitudRepositorio repositorio;

    public SolicitudServiceImpl(SolicitudRepositorio repositorio) {
        this.repositorio = repositorio;
    }

    @Override
    public String crear(SolicitudCreacionDto dto) {
        validarCantidadSolicitantes(dto.getTipoSolicitud(), dto.getSolicitantes().size());

        Solicitud entidad = SolicitudMapper.aEntidadNueva(dto);
        Solicitud guardada = repositorio.save(entidad);

        log.info("Solicitud creada con id={} tipoSolicitud={}", guardada.getId(), guardada.getTipoSolicitud());
        return guardada.getId();
    }

    @Override
    public SolicitudRespuestaDto obtenerPorId(String id) {
        Solicitud entidad = buscarOLanzar(id);
        return SolicitudMapper.aRespuestaDto(entidad);
    }

    @Override
    public List<SolicitudRespuestaDto> obtenerTodas() {
        return repositorio.findAll().stream()
                .map(SolicitudMapper::aRespuestaDto)
                .collect(Collectors.toList());
    }

    @Override
    public void actualizar(String id, SolicitudActualizacionDto dto) {
        Solicitud entidad = buscarOLanzar(id);

        if (dto.getDatosCredito() != null) {
            entidad.setDatosCredito(SolicitudMapper.aDatosCredito(dto.getDatosCredito()));
        }
        if (dto.getEstado() != null) {
            entidad.setEstado(dto.getEstado());
        }

        marcarActualizado(entidad);
        repositorio.save(entidad);

        log.info("Solicitud actualizada con id={}", id);
    }

    @Override
    public void actualizarSolicitante(String id, String idSolicitante, SolicitanteActualizacionDto dto) {
        Solicitud entidad = buscarOLanzar(id);
        Solicitante solicitante = buscarSolicitanteOLanzar(entidad, idSolicitante);

        if (dto.getNombreCompleto() != null) {
            solicitante.setNombreCompleto(dto.getNombreCompleto());
        }
        if (dto.getRfc() != null) {
            solicitante.setRfc(dto.getRfc());
        }
        if (dto.getCurp() != null) {
            solicitante.setCurp(dto.getCurp());
        }
        if (dto.getIngresoMensual() != null) {
            solicitante.setIngresoMensual(dto.getIngresoMensual());
        }
        if (dto.getDomicilio() != null) {
            solicitante.setDomicilio(dto.getDomicilio());
        }

        marcarActualizado(entidad);
        repositorio.save(entidad);

        log.info("Solicitante actualizado id={} de solicitud id={}", idSolicitante, id);
    }

    @Override
    public String agregarSolicitante(String id, SolicitanteDto dto) {
        Solicitud entidad = buscarOLanzar(id);

        int cantidadActual = entidad.getSolicitantes().size();
        if (entidad.getTipoSolicitud() == TipoSolicitud.INDIVIDUAL) {
            throw new ValidacionNegocioException(MSG_INDIVIDUAL);
        }
        if (entidad.getTipoSolicitud() == TipoSolicitud.GRUPAL && cantidadActual >= 3) {
            throw new ValidacionNegocioException(MSG_GRUPAL);
        }

        String nuevoIdSolicitante = SolicitudMapper.siguienteIdSolicitante(entidad.getSolicitantes());
        Solicitante nuevo = SolicitudMapper.aSolicitanteNuevo(dto, nuevoIdSolicitante);
        entidad.getSolicitantes().add(nuevo);

        marcarActualizado(entidad);
        repositorio.save(entidad);

        log.info("Solicitante agregado id={} a solicitud id={}", nuevo.getIdSolicitante(), id);
        return nuevo.getIdSolicitante();
    }

    @Override
    public void eliminar(String id) {
        Solicitud entidad = buscarOLanzar(id);
        repositorio.deleteById(entidad.getId());
        log.info("Solicitud eliminada id={}", id);
    }

    @Override
    public void eliminarSolicitante(String id, String idSolicitante) {
        Solicitud entidad = buscarOLanzar(id);
        Solicitante solicitante = buscarSolicitanteOLanzar(entidad, idSolicitante);

        entidad.getSolicitantes().remove(solicitante);

        if (entidad.getSolicitantes().isEmpty()) {
            repositorio.deleteById(entidad.getId());
            log.info("Solicitud id={} eliminada completamente al quedar sin solicitantes", id);
            return;
        }

        marcarActualizado(entidad);
        repositorio.save(entidad);

        log.info("Solicitante id={} eliminado de solicitud id={}", idSolicitante, id);
    }

    private void validarCantidadSolicitantes(TipoSolicitud tipoSolicitud, int cantidad) {
        if (tipoSolicitud == TipoSolicitud.INDIVIDUAL && cantidad != 1) {
            throw new ValidacionNegocioException(MSG_INDIVIDUAL);
        }
        if (tipoSolicitud == TipoSolicitud.GRUPAL && (cantidad < 1 || cantidad > 3)) {
            throw new ValidacionNegocioException(MSG_GRUPAL);
        }
    }

    private void marcarActualizado(Solicitud entidad) {
        if (entidad.getAuditoria() == null) {
            entidad.setAuditoria(new Auditoria());
        }
        entidad.getAuditoria().setActualizadoEn(Instant.now());
        entidad.getAuditoria().setActualizadoPor(USUARIO_SISTEMA);
    }

    private Solicitud buscarOLanzar(String id) {
        return repositorio.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Solicitud con id " + id + " no encontrada."));
    }

    private Solicitante buscarSolicitanteOLanzar(Solicitud entidad, String idSolicitante) {
        return entidad.getSolicitantes().stream()
                .filter(s -> s.getIdSolicitante().equals(idSolicitante))
                .findFirst()
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "Solicitante con id " + idSolicitante + " no encontrado."));
    }
}
