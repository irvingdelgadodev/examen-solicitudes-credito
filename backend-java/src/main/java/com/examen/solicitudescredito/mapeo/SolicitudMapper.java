package com.examen.solicitudescredito.mapeo;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import com.examen.solicitudescredito.dto.AuditoriaRespuestaDto;
import com.examen.solicitudescredito.dto.DatosCreditoDto;
import com.examen.solicitudescredito.dto.DatosCreditoRespuestaDto;
import com.examen.solicitudescredito.dto.SolicitanteDto;
import com.examen.solicitudescredito.dto.SolicitanteRespuestaDto;
import com.examen.solicitudescredito.dto.SolicitudCreacionDto;
import com.examen.solicitudescredito.dto.SolicitudRespuestaDto;
import com.examen.solicitudescredito.modelo.Auditoria;
import com.examen.solicitudescredito.modelo.DatosCredito;
import com.examen.solicitudescredito.modelo.Estado;
import com.examen.solicitudescredito.modelo.Solicitante;
import com.examen.solicitudescredito.modelo.Solicitud;

public final class SolicitudMapper {

    private static final String USUARIO_SISTEMA = "sistema";

    private SolicitudMapper() {
    }

    public static Solicitud aEntidadNueva(SolicitudCreacionDto dto) {
        Solicitud entidad = new Solicitud();
        entidad.setTipoSolicitud(dto.getTipoSolicitud());
        entidad.setEstado(Estado.NUEVA);
        entidad.setDatosCredito(aDatosCredito(dto.getDatosCredito()));

        List<SolicitanteDto> solicitantesDto = dto.getSolicitantes();
        List<Solicitante> solicitantes = new ArrayList<>();
        for (int i = 0; i < solicitantesDto.size(); i++) {
            solicitantes.add(aSolicitanteNuevo(solicitantesDto.get(i), "S" + (i + 1)));
        }
        entidad.setSolicitantes(solicitantes);

        Instant ahora = Instant.now();
        Auditoria auditoria = new Auditoria();
        auditoria.setCreadoEn(ahora);
        auditoria.setCreadoPor(USUARIO_SISTEMA);
        auditoria.setActualizadoEn(ahora);
        auditoria.setActualizadoPor(USUARIO_SISTEMA);
        entidad.setAuditoria(auditoria);

        return entidad;
    }

    public static DatosCredito aDatosCredito(DatosCreditoDto dto) {
        DatosCredito datosCredito = new DatosCredito();
        datosCredito.setMonto(dto.getMonto());
        datosCredito.setPlazoMeses(dto.getPlazoMeses());
        datosCredito.setTasaAnual(dto.getTasaAnual());
        datosCredito.setDestino(dto.getDestino());
        datosCredito.setMoneda(dto.getMoneda());
        return datosCredito;
    }

    public static Solicitante aSolicitanteNuevo(SolicitanteDto dto, String idSolicitante) {
        Solicitante solicitante = new Solicitante();
        solicitante.setIdSolicitante(idSolicitante);
        solicitante.setNombreCompleto(dto.getNombreCompleto());
        solicitante.setRfc(dto.getRfc());
        solicitante.setCurp(dto.getCurp());
        solicitante.setIngresoMensual(dto.getIngresoMensual());
        solicitante.setDomicilio(dto.getDomicilio());
        return solicitante;
    }

    /**
     * Genera el siguiente idSolicitante disponible con el patron S1, S2, S3...
     * evitando colisiones con ids ya presentes en la solicitud (por ejemplo
     * si se borraron solicitantes intermedios antes de agregar uno nuevo).
     */
    public static String siguienteIdSolicitante(List<Solicitante> existentes) {
        Set<String> usados = existentes.stream()
                .map(Solicitante::getIdSolicitante)
                .collect(Collectors.toSet());

        int siguiente = existentes.size() + 1;
        String candidato = "S" + siguiente;
        while (usados.contains(candidato)) {
            siguiente++;
            candidato = "S" + siguiente;
        }
        return candidato;
    }

    public static SolicitudRespuestaDto aRespuestaDto(Solicitud entidad) {
        List<SolicitanteRespuestaDto> solicitantes = entidad.getSolicitantes().stream()
                .map(s -> new SolicitanteRespuestaDto(
                        s.getIdSolicitante(),
                        s.getNombreCompleto(),
                        s.getRfc(),
                        s.getCurp(),
                        s.getIngresoMensual(),
                        s.getDomicilio()
                ))
                .collect(Collectors.toList());

        DatosCreditoRespuestaDto datosCredito = null;
        if (entidad.getDatosCredito() != null) {
            DatosCredito dc = entidad.getDatosCredito();
            datosCredito = new DatosCreditoRespuestaDto(
                    dc.getMonto(),
                    dc.getPlazoMeses(),
                    dc.getTasaAnual(),
                    dc.getDestino(),
                    dc.getMoneda()
            );
        }

        AuditoriaRespuestaDto auditoria = null;
        if (entidad.getAuditoria() != null) {
            Auditoria a = entidad.getAuditoria();
            auditoria = new AuditoriaRespuestaDto(
                    a.getCreadoEn(),
                    a.getCreadoPor(),
                    a.getActualizadoEn(),
                    a.getActualizadoPor()
            );
        }

        return new SolicitudRespuestaDto(
                entidad.getId(),
                entidad.getTipoSolicitud(),
                entidad.getEstado(),
                datosCredito,
                solicitantes,
                auditoria
        );
    }
}
