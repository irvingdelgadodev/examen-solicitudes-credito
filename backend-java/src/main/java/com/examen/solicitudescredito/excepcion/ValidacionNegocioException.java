package com.examen.solicitudescredito.excepcion;

public class ValidacionNegocioException extends RuntimeException {

    public ValidacionNegocioException(String mensaje) {
        super(mensaje);
    }
}
