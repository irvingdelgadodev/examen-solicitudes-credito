package com.examen.solicitudescredito.dto;

import java.math.BigDecimal;

public record DatosCreditoRespuestaDto(
        BigDecimal monto,
        int plazoMeses,
        BigDecimal tasaAnual,
        String destino,
        String moneda
) {
}
