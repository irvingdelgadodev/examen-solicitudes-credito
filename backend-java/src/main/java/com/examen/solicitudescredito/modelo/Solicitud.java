package com.examen.solicitudescredito.modelo;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "solicitudes_credito")
public class Solicitud {

    @Id
    private String id;

    private TipoSolicitud tipoSolicitud;
    private Estado estado;
    private DatosCredito datosCredito;
    private List<Solicitante> solicitantes = new ArrayList<>();
    private Auditoria auditoria;

    public Solicitud() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public TipoSolicitud getTipoSolicitud() {
        return tipoSolicitud;
    }

    public void setTipoSolicitud(TipoSolicitud tipoSolicitud) {
        this.tipoSolicitud = tipoSolicitud;
    }

    public Estado getEstado() {
        return estado;
    }

    public void setEstado(Estado estado) {
        this.estado = estado;
    }

    public DatosCredito getDatosCredito() {
        return datosCredito;
    }

    public void setDatosCredito(DatosCredito datosCredito) {
        this.datosCredito = datosCredito;
    }

    public List<Solicitante> getSolicitantes() {
        return solicitantes;
    }

    public void setSolicitantes(List<Solicitante> solicitantes) {
        this.solicitantes = solicitantes;
    }

    public Auditoria getAuditoria() {
        return auditoria;
    }

    public void setAuditoria(Auditoria auditoria) {
        this.auditoria = auditoria;
    }
}
