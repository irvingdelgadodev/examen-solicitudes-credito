using System.Text.Json;
using System.Text.Json.Serialization;
using Api.Configuracion;
using Api.Middleware;
using Api.Repositorios;
using Api.Servicios;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using MongoDB.Driver;

namespace Api
{
    public class Startup
    {
        public Startup(IConfiguration configuration)
        {
            Configuration = configuration;
        }

        public IConfiguration Configuration { get; }

        public void ConfigureServices(IServiceCollection services)
        {
            services.Configure<MongoDbSettings>(Configuration.GetSection("MongoDbSettings"));

            services.AddSingleton<IMongoClient>(sp =>
            {
                var configuracionMongo = Configuration.GetSection("MongoDbSettings").Get<MongoDbSettings>();
                return new MongoClient(configuracionMongo.ConnectionString);
            });

            services.AddScoped<ISolicitudRepositorio, SolicitudRepositorio>();
            services.AddScoped<ISolicitudService, SolicitudService>();

            var origenesPermitidos = Configuration.GetSection("Cors:OrigenesPermitidos").Get<string[]>()
                                      ?? new[] { "http://localhost:4200" };

            services.AddCors(opciones =>
            {
                opciones.AddPolicy("PoliticaFrontend", builder =>
                {
                    builder.WithOrigins(origenesPermitidos)
                        .AllowAnyHeader()
                        .AllowAnyMethod();
                });
            });

            services.AddControllers()
                .AddJsonOptions(opciones =>
                {
                    opciones.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
                    opciones.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
                });
        }

        public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
        {
            app.UseMiddleware<ManejadorErroresMiddleware>();

            app.UseRouting();

            app.UseCors("PoliticaFrontend");

            app.UseAuthorization();

            app.UseEndpoints(endpoints =>
            {
                endpoints.MapControllers();
            });
        }
    }
}
