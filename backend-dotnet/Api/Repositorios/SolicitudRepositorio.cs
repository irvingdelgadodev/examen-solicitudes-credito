using System.Collections.Generic;
using System.Threading.Tasks;
using Api.Configuracion;
using Api.Modelos;
using Microsoft.Extensions.Options;
using MongoDB.Bson;
using MongoDB.Driver;

namespace Api.Repositorios
{
    public class SolicitudRepositorio : ISolicitudRepositorio
    {
        private readonly IMongoCollection<Solicitud> _coleccion;

        public SolicitudRepositorio(IMongoClient cliente, IOptions<MongoDbSettings> opciones)
        {
            var configuracion = opciones.Value;
            var baseDeDatos = cliente.GetDatabase(configuracion.DatabaseName);
            _coleccion = baseDeDatos.GetCollection<Solicitud>("solicitudes_credito");
        }

        public async Task CrearAsync(Solicitud solicitud)
        {
            await _coleccion.InsertOneAsync(solicitud);
        }

        public async Task<Solicitud> ObtenerPorIdAsync(string id)
        {
            if (!ObjectId.TryParse(id, out _))
            {
                return null;
            }

            var filtro = Builders<Solicitud>.Filter.Eq(s => s.Id, id);
            return await _coleccion.Find(filtro).FirstOrDefaultAsync();
        }

        public async Task<List<Solicitud>> ObtenerTodasAsync()
        {
            return await _coleccion.Find(Builders<Solicitud>.Filter.Empty).ToListAsync();
        }

        public async Task<bool> ReemplazarAsync(Solicitud solicitud)
        {
            if (!ObjectId.TryParse(solicitud.Id, out _))
            {
                return false;
            }

            var filtro = Builders<Solicitud>.Filter.Eq(s => s.Id, solicitud.Id);
            var resultado = await _coleccion.ReplaceOneAsync(filtro, solicitud);
            return resultado.IsAcknowledged && resultado.MatchedCount > 0;
        }

        public async Task<bool> EliminarAsync(string id)
        {
            if (!ObjectId.TryParse(id, out _))
            {
                return false;
            }

            var filtro = Builders<Solicitud>.Filter.Eq(s => s.Id, id);
            var resultado = await _coleccion.DeleteOneAsync(filtro);
            return resultado.IsAcknowledged && resultado.DeletedCount > 0;
        }
    }
}
