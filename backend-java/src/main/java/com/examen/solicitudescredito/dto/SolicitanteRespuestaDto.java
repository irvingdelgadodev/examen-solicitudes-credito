package com.examen.solicitudescredito.dto;

import java.math.BigDecimal;

public record SolicitanteRespuestaDto(
        String idSolicitante,
        String nombreCompleto,
        String rfc,
        String curp,
        BigDecimal ingresoMensual,
        String domicilio
) {
}
