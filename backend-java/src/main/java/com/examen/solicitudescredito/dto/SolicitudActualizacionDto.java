package com.examen.solicitudescredito.dto;

import com.examen.solicitudescredito.modelo.Estado;

import jakarta.validation.Valid;

public class SolicitudActualizacionDto {

    @Valid
    private DatosCreditoDto datosCredito;

    private Estado estado;

    public SolicitudActualizacionDto() {
    }

    public DatosCreditoDto getDatosCredito() {
        return datosCredito;
    }

    public void setDatosCredito(DatosCreditoDto datosCredito) {
        this.datosCredito = datosCredito;
    }

    public Estado getEstado() {
        return estado;
    }

    public void setEstado(Estado estado) {
        this.estado = estado;
    }
}
