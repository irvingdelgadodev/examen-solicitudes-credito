using System.ComponentModel.DataAnnotations;

namespace Api.Dtos
{
    public class SolicitanteDto
    {
        public string IdSolicitante { get; set; }

        [Required(ErrorMessage = "El nombre completo es obligatorio.")]
        public string NombreCompleto { get; set; }

        [Required(ErrorMessage = "El RFC es obligatorio.")]
        public string Rfc { get; set; }

        [Required(ErrorMessage = "La CURP es obligatoria.")]
        public string Curp { get; set; }

        [Range(0, double.MaxValue, ErrorMessage = "El ingreso mensual no puede ser negativo.")]
        public decimal IngresoMensual { get; set; }

        public string Domicilio { get; set; }
    }
}
