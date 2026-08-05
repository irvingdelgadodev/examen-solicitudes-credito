package com.examen.solicitudescredito.dto;

import java.time.Instant;

public record AuditoriaRespuestaDto(
        Instant creadoEn,
        String creadoPor,
        Instant actualizadoEn,
        String actualizadoPor
) {
}
