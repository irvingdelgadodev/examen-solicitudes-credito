package com.examen.solicitudescredito.modelo;

import java.math.BigDecimal;

public class DatosCredito {

    private BigDecimal monto;
    private int plazoMeses;
    private BigDecimal tasaAnual;
    private String destino;
    private String moneda;

    public DatosCredito() {
    }

    public DatosCredito(BigDecimal monto, int plazoMeses, BigDecimal tasaAnual, String destino, String moneda) {
        this.monto = monto;
        this.plazoMeses = plazoMeses;
        this.tasaAnual = tasaAnual;
        this.destino = destino;
        this.moneda = moneda;
    }

    public BigDecimal getMonto() {
        return monto;
    }

    public void setMonto(BigDecimal monto) {
        this.monto = monto;
    }

    public int getPlazoMeses() {
        return plazoMeses;
    }

    public void setPlazoMeses(int plazoMeses) {
        this.plazoMeses = plazoMeses;
    }

    public BigDecimal getTasaAnual() {
        return tasaAnual;
    }

    public void setTasaAnual(BigDecimal tasaAnual) {
        this.tasaAnual = tasaAnual;
    }

    public String getDestino() {
        return destino;
    }

    public void setDestino(String destino) {
        this.destino = destino;
    }

    public String getMoneda() {
        return moneda;
    }

    public void setMoneda(String moneda) {
        this.moneda = moneda;
    }
}
