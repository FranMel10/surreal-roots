export function OpeningSplash() {
  return (
    <div className="sr-boot" role="status" aria-live="polite" aria-label="Abriendo Surreal Roots">
      <div className="sr-boot-stage">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/surreal-roots-app-logo.jpg" alt="" className="sr-boot-cat" />
        <div className="sr-boot-cup" aria-hidden>
          <span className="sr-boot-steam" />
          <span className="sr-boot-steam sr-boot-steam-2" />
          <span className="sr-boot-steam sr-boot-steam-3" />
          <span className="sr-boot-bowl">
            <span className="sr-boot-coffee" />
          </span>
          <span className="sr-boot-handle" />
        </div>
      </div>
      <p className="sr-boot-name">Surreal Roots</p>
    </div>
  );
}
