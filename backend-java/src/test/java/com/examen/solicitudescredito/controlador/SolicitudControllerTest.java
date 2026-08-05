package com.examen.solicitudescredito.controlador;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.examen.solicitudescredito.dto.DatosCreditoDto;
import com.examen.solicitudescredito.dto.SolicitanteDto;
import com.examen.solicitudescredito.dto.SolicitudCreacionDto;
import com.examen.solicitudescredito.excepcion.RecursoNoEncontradoException;
import com.examen.solicitudescredito.modelo.TipoSolicitud;
import com.examen.solicitudescredito.servicio.SolicitudService;
import com.fasterxml.jackson.databind.ObjectMapper;

@WebMvcTest(SolicitudController.class)
class SolicitudControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private SolicitudService servicio;

    @Test
    void crear_solicitudValida_debeRetornar201() throws Exception {
        SolicitudCreacionDto dto = new SolicitudCreacionDto();
        dto.setTipoSolicitud(TipoSolicitud.INDIVIDUAL);

        DatosCreditoDto datosCredito = new DatosCreditoDto();
        datosCredito.setMonto(new BigDecimal("10000"));
        datosCredito.setPlazoMeses(12);
        datosCredito.setTasaAnual(new BigDecimal("10"));
        datosCredito.setDestino("Personal");
        datosCredito.setMoneda("MXN");
        dto.setDatosCredito(datosCredito);

        SolicitanteDto solicitante = new SolicitanteDto();
        solicitante.setNombreCompleto("Juan Perez");
        solicitante.setRfc("RFC000000AB1");
        solicitante.setCurp("CURP000000HDFXXX01");
        solicitante.setIngresoMensual(new BigDecimal("12000"));
        solicitante.setDomicilio("Calle Falsa 123");
        dto.setSolicitantes(List.of(solicitante));

        when(servicio.crear(any(SolicitudCreacionDto.class))).thenReturn("abc123");

        mockMvc.perform(post("/api/solicitudes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("abc123"));
    }

    @Test
    void obtenerPorId_inexistente_debeRetornar404() throws Exception {
        when(servicio.obtenerPorId("noexiste"))
                .thenThrow(new RecursoNoEncontradoException("Solicitud con id noexiste no encontrada."));

        mockMvc.perform(get("/api/solicitudes/noexiste"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.mensaje").value("Solicitud con id noexiste no encontrada."));
    }
}
