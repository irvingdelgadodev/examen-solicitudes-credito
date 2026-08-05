namespace Api.Modelos
{
    public class DatosCredito
    {
        public decimal Monto { get; set; }
        public int PlazoMeses { get; set; }
        public decimal TasaAnual { get; set; }
        public string Destino { get; set; }
        public string Moneda { get; set; }
    }
}
