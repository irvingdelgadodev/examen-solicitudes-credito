package com.examen.solicitudescredito.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class SolicitanteDto {

    @NotBlank(message = "El nombreCompleto es obligatorio.")
    private String nombreCompleto;

    @NotBlank(message = "El rfc es obligatorio.")
    private String rfc;

    @NotBlank(message = "El curp es obligatorio.")
    private String curp;

    @NotNull(message = "El ingresoMensual es obligatorio.")
    @Positive(message = "El ingresoMensual debe ser mayor que 0.")
    private BigDecimal ingresoMensual;

    @NotBlank(message = "El domicilio es obligatorio.")
    private String domicilio;

    public SolicitanteDto() {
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
