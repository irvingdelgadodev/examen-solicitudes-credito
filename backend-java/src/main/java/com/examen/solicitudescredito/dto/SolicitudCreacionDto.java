package com.examen.solicitudescredito.dto;

import java.util.List;

import com.examen.solicitudescredito.modelo.TipoSolicitud;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public class SolicitudCreacionDto {

    @NotNull(message = "El tipoSolicitud es obligatorio.")
    private TipoSolicitud tipoSolicitud;

    @NotNull(message = "Los datosCredito son obligatorios.")
    @Valid
    private DatosCreditoDto datosCredito;

    @NotEmpty(message = "Debe incluir al menos un solicitante.")
    @Valid
    private List<SolicitanteDto> solicitantes;

    public SolicitudCreacionDto() {
    }

    public TipoSolicitud getTipoSolicitud() {
        return tipoSolicitud;
    }

    public void setTipoSolicitud(TipoSolicitud tipoSolicitud) {
        this.tipoSolicitud = tipoSolicitud;
    }

    public DatosCreditoDto getDatosCredito() {
        return datosCredito;
    }

    public void setDatosCredito(DatosCreditoDto datosCredito) {
        this.datosCredito = datosCredito;
    }

    public List<SolicitanteDto> getSolicitantes() {
        return solicitantes;
    }

    public void setSolicitantes(List<SolicitanteDto> solicitantes) {
        this.solicitantes = solicitantes;
    }
}
