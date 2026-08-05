package com.examen.solicitudescredito.excepcion;

import java.time.Instant;
import java.util.List;

public record ErrorRespuesta(
        int status,
        String mensaje,
        Instant timestamp,
        List<ErrorCampo> errores
) {
}
