namespace Api.Dtos
{
    public class SolicitanteActualizacionDto
    {
        public string NombreCompleto { get; set; }
        public string Rfc { get; set; }
        public string Curp { get; set; }
        public decimal? IngresoMensual { get; set; }
        public string Domicilio { get; set; }
    }
}
