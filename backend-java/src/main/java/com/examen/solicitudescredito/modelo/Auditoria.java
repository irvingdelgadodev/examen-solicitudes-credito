package com.examen.solicitudescredito.modelo;

import java.time.Instant;

public class Auditoria {

    private Instant creadoEn;
    private String creadoPor;
    private Instant actualizadoEn;
    private String actualizadoPor;

    public Auditoria() {
    }

    public Auditoria(Instant creadoEn, String creadoPor, Instant actualizadoEn, String actualizadoPor) {
        this.creadoEn = creadoEn;
        this.creadoPor = creadoPor;
        this.actualizadoEn = actualizadoEn;
        this.actualizadoPor = actualizadoPor;
    }

    public Instant getCreadoEn() {
        return creadoEn;
    }

    public void setCreadoEn(Instant creadoEn) {
        this.creadoEn = creadoEn;
    }

    public String getCreadoPor() {
        return creadoPor;
    }

    public void setCreadoPor(String creadoPor) {
        this.creadoPor = creadoPor;
    }

    public Instant getActualizadoEn() {
        return actualizadoEn;
    }

    public void setActualizadoEn(Instant actualizadoEn) {
        this.actualizadoEn = actualizadoEn;
    }

    public String getActualizadoPor() {
        return actualizadoPor;
    }

    public void setActualizadoPor(String actualizadoPor) {
        this.actualizadoPor = actualizadoPor;
    }
}
