using System.ComponentModel.DataAnnotations;

namespace Api.Dtos
{
    public class DatosCreditoDto
    {
        [Range(0.01, double.MaxValue, ErrorMessage = "El monto debe ser mayor que 0.")]
        public decimal Monto { get; set; }

        [Range(6, 360, ErrorMessage = "El plazo en meses debe estar entre 6 y 360.")]
        public int PlazoMeses { get; set; }

        [Range(0, 200, ErrorMessage = "La tasa anual debe estar entre 0 y 200.")]
        public decimal TasaAnual { get; set; }

        [Required(ErrorMessage = "El destino es obligatorio.")]
        public string Destino { get; set; }

        [Required(ErrorMessage = "La moneda es obligatoria.")]
        public string Moneda { get; set; }
    }
}
