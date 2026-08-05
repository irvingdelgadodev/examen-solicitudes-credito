package com.examen.solicitudescredito.servicio;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.examen.solicitudescredito.dto.DatosCreditoDto;
import com.examen.solicitudescredito.dto.SolicitanteDto;
import com.examen.solicitudescredito.dto.SolicitudCreacionDto;
import com.examen.solicitudescredito.excepcion.RecursoNoEncontradoException;
import com.examen.solicitudescredito.excepcion.ValidacionNegocioException;
import com.examen.solicitudescredito.modelo.Auditoria;
import com.examen.solicitudescredito.modelo.Estado;
import com.examen.solicitudescredito.modelo.Solicitante;
import com.examen.solicitudescredito.modelo.Solicitud;
import com.examen.solicitudescredito.modelo.TipoSolicitud;
import com.examen.solicitudescredito.repositorio.SolicitudRepositorio;
import com.examen.solicitudescredito.servicio.impl.SolicitudServiceImpl;

@ExtendWith(MockitoExtension.class)
class SolicitudServiceImplTest {

    @Mock
    private SolicitudRepositorio repositorio;

    @InjectMocks
    private SolicitudServiceImpl servicio;

    private SolicitanteDto crearSolicitanteDto(String nombre) {
        SolicitanteDto dto = new SolicitanteDto();
        dto.setNombreCompleto(nombre);
        dto.setRfc("RFC000000AB1");
        dto.setCurp("CURP000000HDFXXX01");
        dto.setIngresoMensual(new BigDecimal("15000"));
        dto.setDomicilio("Calle Falsa 123");
        return dto;
    }

    private DatosCreditoDto crearDatosCreditoDto() {
        DatosCreditoDto dto = new DatosCreditoDto();
        dto.setMonto(new BigDecimal("50000"));
        dto.setPlazoMeses(12);
        dto.setTasaAnual(new BigDecimal("15.5"));
        dto.setDestino("Negocio");
        dto.setMoneda("MXN");
        return dto;
    }

    @Test
    void crear_grupalValida_debeGuardarYRetornarId() {
        SolicitudCreacionDto dto = new SolicitudCreacionDto();
        dto.setTipoSolicitud(TipoSolicitud.GRUPAL);
        dto.setDatosCredito(crearDatosCreditoDto());
        dto.setSolicitantes(List.of(
                crearSolicitanteDto("Juan Perez"),
                crearSolicitanteDto("Maria Lopez")
        ));

        when(repositorio.save(any(Solicitud.class))).thenAnswer(invocacion -> {
            Solicitud s = invocacion.getArgument(0);
            s.setId("abc123");
            return s;
        });

        String id = servicio.crear(dto);

        assertEquals("abc123", id);
        verify(repositorio).save(any(Solicitud.class));
    }

    @Test
    void crear_individualConDosSolicitantes_debeLanzarExcepcion() {
        SolicitudCreacionDto dto = new SolicitudCreacionDto();
        dto.setTipoSolicitud(TipoSolicitud.INDIVIDUAL);
        dto.setDatosCredito(crearDatosCreditoDto());
        dto.setSolicitantes(List.of(
                crearSolicitanteDto("Juan Perez"),
                crearSolicitanteDto("Maria Lopez")
        ));

        ValidacionNegocioException ex = assertThrows(ValidacionNegocioException.class,
                () -> servicio.crear(dto));

        assertEquals("INDIVIDUAL requiere exactamente 1 solicitante.", ex.getMessage());
    }

    @Test
    void crear_grupalConCuatroSolicitantes_debeLanzarExcepcion() {
        SolicitudCreacionDto dto = new SolicitudCreacionDto();
        dto.setTipoSolicitud(TipoSolicitud.GRUPAL);
        dto.setDatosCredito(crearDatosCreditoDto());
        dto.setSolicitantes(List.of(
                crearSolicitanteDto("A"),
                crearSolicitanteDto("B"),
                crearSolicitanteDto("C"),
                crearSolicitanteDto("D")
        ));

        ValidacionNegocioException ex = assertThrows(ValidacionNegocioException.class,
                () -> servicio.crear(dto));

        assertEquals("GRUPAL requiere entre 1 y 3 solicitantes.", ex.getMessage());
    }

    @Test
    void eliminarSolicitante_ultimoSolicitante_debeEliminarSolicitudCompleta() {
        Solicitud solicitud = new Solicitud();
        solicitud.setId("sol1");
        solicitud.setTipoSolicitud(TipoSolicitud.INDIVIDUAL);
        solicitud.setEstado(Estado.NUEVA);

        Solicitante solicitante = new Solicitante();
        solicitante.setIdSolicitante("s1");
        solicitante.setNombreCompleto("Juan Perez");

        List<Solicitante> solicitantes = new ArrayList<>();
        solicitantes.add(solicitante);
        solicitud.setSolicitantes(solicitantes);

        solicitud.setAuditoria(new Auditoria());

        when(repositorio.findById("sol1")).thenReturn(Optional.of(solicitud));

        servicio.eliminarSolicitante("sol1", "s1");

        verify(repositorio).deleteById("sol1");
    }

    @Test
    void obtenerPorId_inexistente_debeLanzarRecursoNoEncontrado() {
        when(repositorio.findById("noexiste")).thenReturn(Optional.empty());

        assertThrows(RecursoNoEncontradoException.class, () -> servicio.obtenerPorId("noexiste"));
    }
}
