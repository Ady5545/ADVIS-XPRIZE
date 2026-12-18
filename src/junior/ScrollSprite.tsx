/** Picture-book firefly scroll companion for Junior (scaled to ~29x36). */
export function ScrollSprite() {
  return (
    <svg
      viewBox="0 0 58 72"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* Soft flat lantern aura behind the glowing abdomen */}
      <circle cx="29" cy="50" r="18" fill="#ffe666" opacity="0.26" />
      <circle cx="29" cy="50" r="13.5" fill="#fff299" opacity="0.45" />

      {/* Left & right teal leaf wings (hooks for CSS flutter) */}
      <g className="jr-sprite-left">
        <path
          d="M26 31Q13 24 4 38Q12 50 25 39Z"
          fill="#2ed1bc"
          stroke="#352358"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M23 34Q14 30 9 37Q16 36 22 36Z"
          fill="#9bf5e5"
        />
        <path
          d="M23 36Q15 36 10 38"
          stroke="#18877a"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>

      <g className="jr-sprite-right">
        <path
          d="M32 31Q45 24 54 38Q46 50 33 39Z"
          fill="#2ed1bc"
          stroke="#352358"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M35 34Q44 30 49 37Q42 36 36 36Z"
          fill="#9bf5e5"
        />
        <path
          d="M35 36Q43 36 48 38"
          stroke="#18877a"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>

      {/* Glowing golden firefly abdomen */}
      <path
        d="M29 33C38 33 41 41 39 50C37 58 33 62 29 62C25 62 21 58 19 50C17 41 20 33 29 33Z"
        fill="#ffc82e"
        stroke="#352358"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <ellipse cx="29" cy="50.5" rx="7.2" ry="8.5" fill="#fff39e" />
      <circle cx="26" cy="47.5" r="2.2" fill="#ffffff" opacity="0.8" />

      {/* Plum thorax collar separating face and lantern */}
      <path
        d="M21.5 29Q29 33 36.5 29L37.5 35.5Q29 39 20.5 35.5Z"
        fill="#6e4eb8"
        stroke="#352358"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Antennae with golden tips */}
      <path
        d="M24 12Q21 5 16 5.5M34 12Q37 5 42 5.5"
        stroke="#352358"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <circle cx="15.5" cy="5.5" r="2.3" fill="#ffd84d" stroke="#352358" strokeWidth="2" />
      <circle cx="42.5" cy="5.5" r="2.3" fill="#ffd84d" stroke="#352358" strokeWidth="2" />

      {/* Friendly head & face */}
      <ellipse
        cx="29"
        cy="21"
        rx="11.5"
        ry="9.8"
        fill="#d7c9ff"
        stroke="#352358"
        strokeWidth="2.4"
      />
      <ellipse cx="21" cy="23.5" rx="2.1" ry="1.3" fill="#ff8ba0" />
      <ellipse cx="37" cy="23.5" rx="2.1" ry="1.3" fill="#ff8ba0" />
      <circle cx="24.5" cy="20.2" r="2" fill="#352358" />
      <circle cx="33.5" cy="20.2" r="2" fill="#352358" />
      <circle cx="25.2" cy="19.5" r="0.75" fill="#ffffff" />
      <circle cx="34.2" cy="19.5" r="0.75" fill="#ffffff" />
      <path
        d="M26 24.5Q29 27.4 32 24.5"
        stroke="#352358"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
