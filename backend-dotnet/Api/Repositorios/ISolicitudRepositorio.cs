using System.Collections.Generic;
using System.Threading.Tasks;
using Api.Modelos;

namespace Api.Repositorios
{
    public interface ISolicitudRepositorio
    {
        Task CrearAsync(Solicitud solicitud);
        Task<Solicitud> ObtenerPorIdAsync(string id);
        Task<List<Solicitud>> ObtenerTodasAsync();
        Task<bool> ReemplazarAsync(Solicitud solicitud);
        Task<bool> EliminarAsync(string id);
    }
}
