package com.examen.solicitudescredito.repositorio;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.examen.solicitudescredito.modelo.Solicitud;

@Repository
public interface SolicitudRepositorio extends MongoRepository<Solicitud, String> {
}
