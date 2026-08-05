package com.examen.solicitudescredito.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class DatosCreditoDto {

    @NotNull(message = "El monto es obligatorio.")
    @Positive(message = "El monto debe ser mayor que 0.")
    private BigDecimal monto;

    @Min(value = 6, message = "El plazoMeses debe ser mayor o igual a 6.")
    @Max(value = 360, message = "El plazoMeses debe ser menor o igual a 360.")
    private int plazoMeses;

    @NotNull(message = "La tasaAnual es obligatoria.")
    @DecimalMin(value = "0", message = "La tasaAnual debe ser mayor o igual a 0.")
    @DecimalMax(value = "200", message = "La tasaAnual debe ser menor o igual a 200.")
    private BigDecimal tasaAnual;

    @NotBlank(message = "El destino es obligatorio.")
    private String destino;

    @NotBlank(message = "La moneda es obligatoria.")
    private String moneda;

    public DatosCreditoDto() {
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
