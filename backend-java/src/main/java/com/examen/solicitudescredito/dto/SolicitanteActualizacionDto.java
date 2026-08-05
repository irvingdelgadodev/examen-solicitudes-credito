package com.examen.solicitudescredito.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.Positive;

public class SolicitanteActualizacionDto {

    private String nombreCompleto;
    private String rfc;
    private String curp;

    @Positive(message = "El ingresoMensual debe ser mayor que 0.")
    private BigDecimal ingresoMensual;

    private String domicilio;

    public SolicitanteActualizacionDto() {
    }

    public String getNombreCompleto() {
        return nombreCompleto;
    }

    public void setNombreCompleto(String nombreCompleto) {
        this.nombreCompleto = nombreCompleto;
    }

    public String getRfc() {
        return rfc;
    }

    public void setRfc(String rfc) {
        this.rfc = rfc;
    }

    public String getCurp() {
        return curp;
    }

    public void setCurp(String curp) {
        this.curp = curp;
    }

    public BigDecimal getIngresoMensual() {
        return ingresoMensual;
    }

    public void setIngresoMensual(BigDecimal ingresoMensual) {
        this.ingresoMensual = ingresoMensual;
    }

    public String getDomicilio() {
        return domicilio;
    }

    public void setDomicilio(String domicilio) {
        this.domicilio = domicilio;
    }
}
