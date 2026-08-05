package com.examen.solicitudescredito.controlador;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.examen.solicitudescredito.dto.IdRespuestaDto;
import com.examen.solicitudescredito.dto.IdSolicitanteRespuestaDto;
import com.examen.solicitudescredito.dto.SolicitanteActualizacionDto;
import com.examen.solicitudescredito.dto.SolicitanteDto;
import com.examen.solicitudescredito.dto.SolicitudActualizacionDto;
import com.examen.solicitudescredito.dto.SolicitudCreacionDto;
import com.examen.solicitudescredito.dto.SolicitudRespuestaDto;
import com.examen.solicitudescredito.servicio.SolicitudService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/solicitudes")
public class SolicitudController {

    private final SolicitudService servicio;

    public SolicitudController(SolicitudService servicio) {
        this.servicio = servicio;
    }

    @PostMapping
    public ResponseEntity<IdRespuestaDto> crear(@Valid @RequestBody SolicitudCreacionDto dto) {
        String id = servicio.crear(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(new IdRespuestaDto(id));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SolicitudRespuestaDto> obtenerPorId(@PathVariable String id) {
        return ResponseEntity.ok(servicio.obtenerPorId(id));
    }

    @GetMapping
    public ResponseEntity<List<SolicitudRespuestaDto>> obtenerTodas() {
        return ResponseEntity.ok(servicio.obtenerTodas());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Void> actualizar(@PathVariable String id,
                                            @Valid @RequestBody SolicitudActualizacionDto dto) {
        servicio.actualizar(id, dto);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/solicitantes/{idSolicitante}")
    public ResponseEntity<Void> actualizarSolicitante(@PathVariable String id,
                                                       @PathVariable String idSolicitante,
                                                       @Valid @RequestBody SolicitanteActualizacionDto dto) {
        servicio.actualizarSolicitante(id, idSolicitante, dto);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/solicitantes")
    public ResponseEntity<IdSolicitanteRespuestaDto> agregarSolicitante(@PathVariable String id,
                                                                         @Valid @RequestBody SolicitanteDto dto) {
        String idSolicitante = servicio.agregarSolicitante(id, dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(new IdSolicitanteRespuestaDto(idSolicitante));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable String id) {
        servicio.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}/solicitantes/{idSolicitante}")
    public ResponseEntity<Void> eliminarSolicitante(@PathVariable String id, @PathVariable String idSolicitante) {
        servicio.eliminarSolicitante(id, idSolicitante);
        return ResponseEntity.noContent().build();
    }
}
