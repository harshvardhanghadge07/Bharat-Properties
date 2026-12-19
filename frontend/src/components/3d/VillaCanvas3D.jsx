export default function VillaCanvas3D({ entering }) {
  return (
    <div className="villa3d-stage" aria-hidden="true">
      <div className={`villa3d-scene ${entering ? 'villa3d-scene--entering' : ''}`}>
        {/* Soft architectural floor glow & halo ring */}
        <div className="villa3d-ring" />
        <div className="villa3d-plinth" />
        <div className="villa3d-lawn" />

        {/* Infinity pool */}
        <div className="villa3d-pool">
          <div className="villa3d-pool-water" />
        </div>

        {/* Ground floor architectural volume */}
        <div className="villa3d-ground">
          <div className="villa3d-face villa3d-ground-front">
            <div className="villa3d-window villa3d-window--wide">
              <span />
              <span />
              <span />
            </div>
          </div>
          <div className="villa3d-face villa3d-ground-right">
            <div className="villa3d-window villa3d-window--side" />
          </div>
          <div className="villa3d-face villa3d-ground-top" />
          <div className="villa3d-overhang" />
        </div>

        {/* Second floor cantilevered penthouse suite */}
        <div className="villa3d-upper">
          <div className="villa3d-face villa3d-upper-front">
            <div className="villa3d-window villa3d-window--upper" />
          </div>
          <div className="villa3d-face villa3d-upper-right" />
          <div className="villa3d-face villa3d-upper-top" />
          <div className="villa3d-roof-trim" />
          <div className="villa3d-balcony" />
        </div>

        {/* Subtle front entrance steps */}
        <div className="villa3d-step villa3d-step--1" />
        <div className="villa3d-step villa3d-step--2" />
      </div>
    </div>
  )
}
