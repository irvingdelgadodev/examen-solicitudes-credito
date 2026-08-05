package com.examen.solicitudescredito.servicio;

import java.util.List;

import com.examen.solicitudescredito.dto.SolicitanteActualizacionDto;
import com.examen.solicitudescredito.dto.SolicitanteDto;
import com.examen.solicitudescredito.dto.SolicitudActualizacionDto;
import com.examen.solicitudescredito.dto.SolicitudCreacionDto;
import com.examen.solicitudescredito.dto.SolicitudRespuestaDto;

public interface SolicitudService {

    String crear(SolicitudCreacionDto dto);

    SolicitudRespuestaDto obtenerPorId(String id);

    List<SolicitudRespuestaDto> obtenerTodas();

    void actualizar(String id, SolicitudActualizacionDto dto);

    void actualizarSolicitante(String id, String idSolicitante, SolicitanteActualizacionDto dto);

    String agregarSolicitante(String id, SolicitanteDto dto);

    void eliminar(String id);

    void eliminarSolicitante(String id, String idSolicitante);
}
