import './App.css';
import programasData from './data/Programas_en_una_nota.json';
import { useState } from 'react';

// Importar todas las imágenes de participantes
const participantesImgs = require.context('./img/participantes', false, /\.(png|jpe?g|svg)$/);

function getYoutubeEmbed(link) {
  // Solo soporta links de YouTube
  const match = link.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (match) {
    return `https://www.youtube.com/embed/${match[1]}`;
  }
  return null;
}

function getParticipanteImg(nombre) {
  // Normalizar nombre para archivo (quita tildes, espacios, mayúsculas)
  const nombreArchivo = nombre
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // quita tildes
    .replace(/\s+/g, '_') // espacios por guion bajo
    .replace(/[^a-zA-Z0-9_]/g, '') // quita caracteres especiales
    .toLowerCase() + '.png';

  try {
    return participantesImgs('./' + nombreArchivo);
  } catch {
    return participantesImgs('./unknown.png');
  }
}

function App() {
  // Obtener todos los programas y ordenarlos por ID
  const programas = Object.values(programasData.programas).sort((a, b) => a.id - b.id);

  // Encontrar la key del programa con la ID más alta
  const maxId = Math.max(...programas.map(p => p.id));
  const maxIdKey = Object.keys(programasData.programas).find(
    key => programasData.programas[key].id === maxId
  );

  // Cambiar de programa al hacer click
  const [programaKey, setProgramaKey] = useState(maxIdKey);
  const programa = programasData.programas[programaKey];
  const index = programas.findIndex(p => p.id === programa.id);
  const prev = index > 0 ? programas[index - 1] : null;
  const next = index < programas.length - 1 ? programas[index + 1] : null;

  // Encontrar la key del programa por ID
  const getKeyById = (id) => {
    return Object.keys(programasData.programas).find(
      key => programasData.programas[key].id === id
    );
  };

  const embedUrl = getYoutubeEmbed(programa.link_programa);

  // Obtener el podio de los 3 mejores participantes
  const podio = [...(programa.participantes || [])]
    .sort((a, b) => b.puntos - a.puntos)
    .slice(0, 3);

  return (
    <div className="App">
      <h1>En Una Nota</h1>
      <div className="programa-semanal">
        <div className="programa-header">
          <div>
            {prev && (
              <button
                className="nav-button"
                onClick={() => setProgramaKey(getKeyById(prev.id))}
                title={`Ir a programa anterior (${prev.fecha})`}
              >
                ◀ {prev.fecha}
              </button>
            )}
          </div>
          <h2>Programa de la semana: {programa.fecha}</h2>
          <div>
            {next && (
              <button
                className="nav-button"
                onClick={() => setProgramaKey(getKeyById(next.id))}
                title={`Ir a programa siguiente (${next.fecha})`}
              >
                {next.fecha} ▶
              </button>
            )}
          </div>
        </div>
        {embedUrl && (
          <div style={{ margin: '24px 0', display: 'flex', justifyContent: 'center' }}>
            <iframe
              width="560"
              height="315"
              src={embedUrl}
              title="YouTube video player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            ></iframe>
          </div>
        )}
        {/* Podio de participantes */}
        <div className="podio-container">
          <h3 className="podio-title">PODIO DE PARTICIPANTES</h3>
          <div className="podio">
            {podio.map((p, idx) => (
              <div key={p.nombre} className="podio-participante">
                <div className="podio-medal">
                  {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}
                </div>
                <div className="podio-stand">
                  <img
                    src={getParticipanteImg(p.nombre)}
                    alt={p.nombre}
                    className="podio-avatar"
                  />
                </div>
                <div className="podio-info">
                  <div className="podio-nombre">{p.nombre}</div>
                  <div className="podio-puntos">{p.puntos} PUNTOS</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="lista-canciones">
          {programa.canciones.map((cancion, idx) => (
            <div
              key={idx}
              className="cancion"
              onClick={() => window.open(cancion.link_cancion, '_blank')}
              title="Haz click para ir al enlace"
            >
              <h3>{cancion.titulo}</h3>
              <p>{cancion.artista}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;