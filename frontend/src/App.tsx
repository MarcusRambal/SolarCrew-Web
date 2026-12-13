function App() {
  return (
    <main className="welcome">
      <div className="welcome__mark" aria-hidden="true">
        SC
      </div>
      <p className="welcome__eyebrow">SolarCrew</p>
      <h1>Tu espacio de trabajo está listo.</h1>
      <p className="welcome__description">
        El entorno de desarrollo ya está preparado. Empieza a construir desde
        aquí.
      </p>
      <span className="welcome__status">
        <span className="welcome__status-dot" />
        Frontend conectado
      </span>
    </main>
  );
}

export default App;
