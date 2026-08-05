package com.examen.solicitudescredito.dto;

import java.util.List;

import com.examen.solicitudescredito.modelo.Estado;
import com.examen.solicitudescredito.modelo.TipoSolicitud;

public record SolicitudRespuestaDto(
        String id,
        TipoSolicitud tipoSolicitud,
        Estado estado,
        DatosCreditoRespuestaDto datosCredito,
        List<SolicitanteRespuestaDto> solicitantes,
        AuditoriaRespuestaDto auditoria
) {
}
