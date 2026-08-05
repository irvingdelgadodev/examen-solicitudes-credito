package com.examen.solicitudescredito.modelo;

import java.math.BigDecimal;

public class Solicitante {

    private String idSolicitante;
    private String nombreCompleto;
    private String rfc;
    private String curp;
    private BigDecimal ingresoMensual;
    private String domicilio;

    public Solicitante() {
    }

    public Solicitante(String idSolicitante, String nombreCompleto, String rfc, String curp,
                        BigDecimal ingresoMensual, String domicilio) {
        this.idSolicitante = idSolicitante;
        this.nombreCompleto = nombreCompleto;
        this.rfc = rfc;
        this.curp = curp;
        this.ingresoMensual = ingresoMensual;
        this.domicilio = domicilio;
    }

    public String getIdSolicitante() {
        return idSolicitante;
    }

    public void setIdSolicitante(String idSolicitante) {
        this.idSolicitante = idSolicitante;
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
