const SHANNON_CENTRE = [52.7109, -8.8787];

const typeDetails = {
  story: { label: "Story", icon: "◎", color: "#a9d6d2" },
  event: { label: "Gathering", icon: "❋", color: "#f1ca5a" },
  trail: { label: "Trail", icon: "〰", color: "#d6e65e" },
  project: { label: "Local project", icon: "⌂", color: "#e9795f" },
};

const filterDetails = {
  all: {
    label: "Everything",
    insight: "All visible Common Ground contributions overlap here, making Shannon readable as a layered civic ecology.",
    relations: ["layered commons", "neighbourly overlaps", "shared civic surface", "local invitations"],
  },
  story: {
    label: "Stories",
    insight: "The map quietens into a memory landscape of local voices, observations, and lived experience.",
    relations: ["local memory", "oral histories", "lived experience", "story atlas"],
  },
  event: {
    label: "Gatherings",
    insight: "The town becomes a social field of invitations, encounters, workshops, and shared tables.",
    relations: ["shared tables", "workshops", "local invitations", "social encounters"],
  },
  trail: {
    label: "Trails",
    insight: "Walking routes come forward, turning the map into a slow atlas of movement and discovery.",
    relations: ["slow pathways", "walking loops", "reflective journeys", "movement routes"],
  },
  project: {
    label: "Local projects",
    insight: "Stewardship, repair, ecology, and neighbourly care become the visible infrastructure of town.",
    relations: ["stewardship network", "repair commons", "pollinator care", "volunteer systems"],
  },
};

const layerDetails = {
  community: {
    types: ["story", "event", "trail", "project"],
    relations: ["shared civic surface", "neighbourly overlaps", "local invitations"],
  },
  green: {
    types: ["trail", "project", "story"],
    relations: ["pollinator routes", "green stewardship", "ecological memory"],
  },
  walking: {
    types: ["trail", "story", "event"],
    relations: ["memory walks", "social walking", "slow pathways"],
  },
};

const preferredLayerByFilter = {
  story: "community",
  event: "community",
  trail: "walking",
  project: "green",
};

const seedPins = [
  {
    id: 1,
    type: "event",
    title: "Community table",
    description: "Bring something small to share and meet people from across Shannon.",
    host: "Shannon Neighbours",
    distance: "Town centre",
    note: "Saturday\n12 noon",
    lat: 52.7123,
    lng: -8.8773,
  },
  {
    id: 2,
    type: "story",
    title: "Voices of the estuary",
    description: "Memories of work, weather, and growing up beside the Shannon Estuary.",
    host: "Local Story Circle",
    distance: "Near the estuary",
    note: "Listen to\na local memory",
    lat: 52.7038,
    lng: -8.8894,
  },
  {
    id: 3,
    type: "trail",
    title: "Town park loop",
    description: "A gentle green loop for a short walk, a chat, or a quiet pause.",
    host: "Shannon Walkers",
    distance: "25 min loop",
    note: "Mostly level\nGreen route",
    lat: 52.718,
    lng: -8.879,
  },
  {
    id: 4,
    type: "project",
    title: "Share and repair",
    description: "A growing network for borrowing tools and helping neighbours mend things.",
    host: "Common Ground Shannon",
    distance: "Shannon centre",
    note: "Skills welcome\nAll ages",
    lat: 52.7094,
    lng: -8.8716,
  },
  {
    id: 5,
    type: "story",
    title: "How Shannon grew",
    description: "A collection of small stories about the town's streets, homes, and people.",
    host: "Shannon Library Friends",
    distance: "Near the library",
    note: "Six short\nlocal stories",
    lat: 52.7111,
    lng: -8.8843,
  },
  {
    id: 6,
    type: "event",
    title: "Fix-it afternoon",
    description: "Bring something broken or lend a hand. No repair experience needed.",
    host: "Repair Together",
    distance: "Ballycasey",
    note: "Sunday\n2-5pm",
    lat: 52.7224,
    lng: -8.8649,
  },
  {
    id: 7,
    type: "project",
    title: "Pocket pollinator patch",
    description: "Help make a small haven for insects, wildflowers, and neighbours.",
    host: "Green Shannon",
    distance: "Near Drumgeely",
    note: "Next session\nTuesday",
    lat: 52.7054,
    lng: -8.868,
  },
  {
    id: 8,
    type: "trail",
    title: "Estuary listening walk",
    description: "A reflective walk linking memory, weather, birdsong, and the edge of the estuary.",
    host: "Common Ground Walks",
    distance: "Estuary edge",
    note: "Slow walk\n45 mins",
    lat: 52.7062,
    lng: -8.8932,
  },
];

const symbols = [
  { icon: "❋", label: "Making" },
  { icon: "♬", label: "Music" },
  { icon: "♧", label: "Growing" },
  { icon: "〰", label: "Walking" },
  { icon: "◎", label: "Stories" },
  { icon: "✦", label: "Helping" },
  { icon: "⌂", label: "Neighbourhood" },
  { icon: "☼", label: "Outdoors" },
  { icon: "∞", label: "Learning" },
];

function loadCustomPins() {
  try {
    const saved = JSON.parse(localStorage.getItem("commonGroundPins") || "[]");
    return saved.filter((pin) => Number.isFinite(pin.lat) && Number.isFinite(pin.lng));
  } catch {
    return [];
  }
}

let pins = [...seedPins, ...loadCustomPins()];
let selectedSymbols = JSON.parse(localStorage.getItem("commonGroundSymbols") || "[]");
let currentFilter = "all";
let currentLayer = "community";
let selectedPinId = pins[0]?.id;
let selectedLocation = { lat: SHANNON_CENTRE[0], lng: SHANNON_CENTRE[1] };
let isPlacingPin = false;
let userLocationLayer = null;

const markerLayers = new Map();
const featureCard = document.querySelector("#featureCard");
const nearbyGrid = document.querySelector("#nearbyGrid");
const identityModal = document.querySelector("#identityModal");
const pinModal = document.querySelector("#pinModal");
const toast = document.querySelector("#toast");
const mapFrame = document.querySelector(".map-frame");
const placementMessage = document.querySelector("#placementMessage");
const visibleCount = document.querySelector("#visibleCount");
const mapInsight = document.querySelector("#mapInsight");
const relationshipPanel = document.querySelector("#relationshipPanel");

const map = L.map("mapCanvas", {
  center: SHANNON_CENTRE,
  zoom: 13,
  minZoom: 12,
  maxZoom: 19,
  zoomControl: true,
  attributionControl: true,
  keyboard: true,
  tap: true,
});

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}).addTo(map);

map.zoomControl.setPosition("topright");
map.attributionControl.setPosition("bottomright");

const thematicLayer = L.layerGroup().addTo(map);

function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "CG";
}

function sourceLabel(pin) {
  return Number(pin.id) > 1000
    ? "Added through Common Ground"
    : "Starter example for the app";
}

function visiblePins() {
  return pins.filter((pin) => {
    const matchesFilter = currentFilter === "all" || currentFilter === pin.type;
    const matchesLayer = layerDetails[currentLayer].types.includes(pin.type);
    return matchesFilter && matchesLayer;
  });
}

function setActiveLayer(layer) {
  currentLayer = layer;
  document.querySelectorAll(".layer-switcher [data-layer]").forEach((item) => {
    item.classList.toggle("active", item.dataset.layer === currentLayer);
  });
}

function ensureLayerSupportsFilter() {
  if (currentFilter === "all" || layerDetails[currentLayer].types.includes(currentFilter)) return;
  setActiveLayer(preferredLayerByFilter[currentFilter] || "community");
}

function markerIcon(pin) {
  const type = typeDetails[pin.type];
  return L.divIcon({
    className: "community-marker",
    html: `<div class="marker-pin" style="--pin-color:${type.color}"><span aria-hidden="true">${type.icon}</span></div>`,
    iconSize: [34, 40],
    iconAnchor: [17, 37],
    tooltipAnchor: [0, -32],
  });
}

function clusterIcon(group) {
  const types = [...new Set(group.map((pin) => pin.type))];
  const primary = typeDetails[types[0]];
  const accent = typeDetails[types[1] || types[0]];
  return L.divIcon({
    className: "community-cluster",
    html: `
      <div class="cluster-bloom" role="img"
        aria-label="${group.length} nearby community contributions. Zoom in to explore."
        style="--cluster-color:${primary.color};--cluster-accent:${accent.color}">
        <span>${group.length}</span>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });
}

function groupNearbyPins(pinsToGroup) {
  if (map.getZoom() >= 15) return pinsToGroup.map((pin) => [pin]);

  const groups = [];
  const threshold = map.getZoom() <= 13 ? 110 : 78;

  pinsToGroup.forEach((pin) => {
    const point = map.project([pin.lat, pin.lng], map.getZoom());
    const group = groups.find((candidate) => {
      const centre = candidate.reduce(
        (sum, item) => {
          const itemPoint = map.project([item.lat, item.lng], map.getZoom());
          return { x: sum.x + itemPoint.x, y: sum.y + itemPoint.y };
        },
        { x: 0, y: 0 },
      );
      centre.x /= candidate.length;
      centre.y /= candidate.length;
      return point.distanceTo(L.point(centre.x, centre.y)) < threshold;
    });

    if (group) group.push(pin);
    else groups.push([pin]);
  });

  return groups;
}

function routeStyle(color, opacity = 0.68) {
  return {
    color,
    weight: 4,
    opacity,
    dashArray: "4 10",
    lineCap: "round",
    lineJoin: "round",
    interactive: false,
  };
}

function renderThematicLayer() {
  thematicLayer.clearLayers();
  mapFrame.dataset.layer = currentLayer;
  mapFrame.dataset.filter = currentFilter;

  const ecologyZones = [
    [52.718, -8.879, 430],
    [52.7054, -8.868, 300],
    [52.7062, -8.8932, 260],
  ];

  if (currentLayer === "green" || currentFilter === "project") {
    ecologyZones.forEach(([lat, lng, radius]) => {
      L.circle([lat, lng], {
        radius,
        color: "#6f956b",
        weight: 2,
        dashArray: "6 8",
        fillColor: "#cad9aa",
        fillOpacity: currentLayer === "green" ? 0.24 : 0.12,
        interactive: false,
      }).addTo(thematicLayer);
    });
  }

  if (currentLayer === "walking" || currentFilter === "trail") {
    L.polyline(
      [
        [52.7038, -8.8894],
        [52.7062, -8.8932],
        [52.7111, -8.8843],
        [52.718, -8.879],
      ],
      routeStyle("#db745e", currentLayer === "walking" ? 0.78 : 0.56),
    ).addTo(thematicLayer);
  }

  if (currentFilter === "story" && currentLayer !== "walking") {
    L.polyline(
      [
        [52.7038, -8.8894],
        [52.7111, -8.8843],
      ],
      routeStyle("#72a9a5", 0.42),
    ).addTo(thematicLayer);
  }

  if (currentFilter === "event") {
    L.circle([52.7123, -8.8773], {
      radius: 520,
      color: "#d6a842",
      weight: 1,
      fillColor: "#f1ca5a",
      fillOpacity: 0.12,
      interactive: false,
    }).addTo(thematicLayer);
  }
}

function renderPins() {
  markerLayers.forEach((marker) => marker.remove());
  markerLayers.clear();

  const shownPins = visiblePins();
  const groups = groupNearbyPins(shownPins);
  visibleCount.textContent = `${shownPins.length} ${shownPins.length === 1 ? "contribution" : "contributions"}`;

  groups.forEach((group) => {
    if (group.length === 1) {
      const pin = group[0];
      const type = typeDetails[pin.type];
      const marker = L.marker([pin.lat, pin.lng], {
        icon: markerIcon(pin),
        title: `${type.label}: ${pin.title}`,
        keyboard: true,
        riseOnHover: true,
      })
        .addTo(map)
        .bindTooltip(pin.title, { direction: "top", offset: [0, -38] });

      marker.on("click", () => selectPin(pin.id, true));
      markerLayers.set(Number(pin.id), marker);
      return;
    }

    const centre = [
      group.reduce((sum, pin) => sum + pin.lat, 0) / group.length,
      group.reduce((sum, pin) => sum + pin.lng, 0) / group.length,
    ];
    const cluster = L.marker(centre, {
      icon: clusterIcon(group),
      title: `${group.length} nearby community contributions. Zoom in to explore.`,
      keyboard: false,
      riseOnHover: true,
    }).addTo(map);

    cluster.on("click", () => {
      const bounds = L.latLngBounds(group.map((pin) => [pin.lat, pin.lng]));
      map.fitBounds(bounds.pad(0.35), { maxZoom: 16, animate: true });
    });
    markerLayers.set(`cluster-${group.map((pin) => pin.id).join("-")}`, cluster);
  });
}

function animateFeatureCard() {
  featureCard.classList.remove("is-redrawing");
  window.requestAnimationFrame(() => {
    featureCard.classList.add("is-redrawing");
    window.setTimeout(() => featureCard.classList.remove("is-redrawing"), 220);
  });
}

function selectPin(id, moveMap = false) {
  const pin = pins.find((item) => Number(item.id) === Number(id));
  if (!pin) return;
  const type = typeDetails[pin.type];
  selectedPinId = pin.id;

  markerLayers.forEach((marker, markerId) => {
    marker.getElement()?.classList.toggle("is-active", markerId === Number(id));
  });

  document.querySelector("#featureType").textContent = type.label;
  document.querySelector("#featureDistance").textContent = pin.distance;
  document.querySelector("#featureSource").textContent = sourceLabel(pin);
  document.querySelector("#featureTitle").textContent = pin.title;
  document.querySelector("#featureDescription").textContent = pin.description;
  document.querySelector("#featureHost").textContent = pin.host;
  document.querySelector("#featureAvatar").textContent = initials(pin.host);
  document.querySelector("#featureVisual").style.background = type.color;
  document.querySelector("#featureVisual .visual-icon").textContent = type.icon;
  document.querySelector("#featureLabel").innerHTML = pin.note.replace("\n", "<br>");
  featureCard.classList.remove("closed");
  animateFeatureCard();

  if (moveMap) map.panTo([pin.lat, pin.lng], { animate: true, duration: 0.55 });
}

function updateFeatureCardForState() {
  const shownPins = visiblePins();
  if (!shownPins.length) {
    featureCard.classList.add("closed");
    selectedPinId = null;
    return;
  }

  const selectedStillVisible = shownPins.find((pin) => Number(pin.id) === Number(selectedPinId));
  selectPin((selectedStillVisible || shownPins[0]).id, false);
}

function relationLabels() {
  const shownTypes = [...new Set(visiblePins().map((pin) => pin.type))];
  const labels = [...filterDetails[currentFilter].relations];

  if (shownTypes.includes("story") && shownTypes.includes("trail")) labels.unshift("memory walks");
  if (shownTypes.includes("project") && currentLayer === "green") labels.unshift("pollinator stewardship");
  if (shownTypes.includes("event") && shownTypes.includes("trail")) labels.unshift("social walking");
  if (shownTypes.includes("story") && shownTypes.includes("event")) labels.unshift("intergenerational encounters");
  if (currentFilter !== "all") labels.push(...layerDetails[currentLayer].relations);

  return [...new Set(labels)].slice(0, 4);
}

function renderRelationships() {
  relationshipPanel.innerHTML = relationLabels()
    .map((label) => `<span>${label}</span>`)
    .join("");
}

function renderNearby() {
  const shownPins = visiblePins();
  const cards = shownPins.length ? shownPins.slice(0, 3) : pins.slice(0, 3);

  nearbyGrid.innerHTML = cards
    .map((pin) => {
      const type = typeDetails[pin.type];
      return `
        <article class="nearby-card" style="--card-color:${type.color}" data-id="${pin.id}" tabindex="0">
          <div class="nearby-card-top">
            <span class="nearby-icon" aria-hidden="true">${type.icon}</span>
            <span class="type-pill">${type.label}</span>
          </div>
          <div>
            <small class="source-note">${sourceLabel(pin)}</small>
            <h3>${pin.title}</h3>
            <p>${pin.description}</p>
          </div>
        </article>
      `;
    })
    .join("");

  nearbyGrid.querySelectorAll(".nearby-card").forEach((card) => {
    const openCard = () => {
      selectPin(card.dataset.id, true);
      document.querySelector(".map-section").scrollIntoView({ behavior: "smooth" });
    };
    card.addEventListener("click", openCard);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openCard();
      }
    });
  });
}

function refreshMapReading({ preserveSelection = true } = {}) {
  if (!preserveSelection) selectedPinId = null;
  mapInsight.textContent = filterDetails[currentFilter].insight;
  renderThematicLayer();
  renderPins();
  renderRelationships();
  renderNearby();
  updateFeatureCardForState();
}

function renderSymbolOptions() {
  const grid = document.querySelector("#symbolGrid");
  grid.innerHTML = symbols
    .map(
      (symbol) => `
        <button class="symbol-option${selectedSymbols.includes(symbol.label) ? " selected" : ""}" data-symbol="${symbol.label}">
          <span aria-hidden="true">${symbol.icon}</span>
          <small>${symbol.label}</small>
        </button>
      `,
    )
    .join("");

  grid.querySelectorAll(".symbol-option").forEach((button) => {
    button.addEventListener("click", () => {
      const label = button.dataset.symbol;
      if (selectedSymbols.includes(label)) {
        selectedSymbols = selectedSymbols.filter((item) => item !== label);
        button.classList.remove("selected");
      } else if (selectedSymbols.length < 3) {
        selectedSymbols.push(label);
        button.classList.add("selected");
      } else {
        showToast("Choose up to three symbols");
      }
    });
  });
}

function updateIdentity() {
  const selected = symbols.filter((symbol) => selectedSymbols.includes(symbol.label));
  document.querySelector("#identitySymbols").textContent = selected.length
    ? selected.map((symbol) => symbol.icon).join("")
    : "✦";
  document.querySelector("#identityLabel").textContent = selected.length
    ? selected.map((symbol) => symbol.label).join(" · ")
    : "Choose yours";
}

function openModal(modal) {
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  setTimeout(() => modal.querySelector("button, input, select")?.focus(), 0);
}

function closeModal(modal) {
  modal.hidden = true;
  document.body.style.overflow = "";
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove("visible"), 2400);
}

function updateLocationStatus() {
  document.querySelector("#pinCoordinates").textContent =
    `${selectedLocation.lat.toFixed(5)}, ${selectedLocation.lng.toFixed(5)}`;
}

function startPlacement() {
  isPlacingPin = true;
  placementMessage.hidden = false;
  mapFrame.classList.add("placing");
  featureCard.classList.add("closed");
  showToast("Tap a place on the map");
}

function cancelPlacement() {
  isPlacingPin = false;
  placementMessage.hidden = true;
  mapFrame.classList.remove("placing");
}

map.on("click", (event) => {
  if (!isPlacingPin) return;
  selectedLocation = { lat: event.latlng.lat, lng: event.latlng.lng };
  updateLocationStatus();
  cancelPlacement();
  openModal(pinModal);
});

map.on("zoomend", () => {
  renderPins();
  updateFeatureCardForState();
});

document.querySelectorAll(".filter-chip").forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("active", chip === button));
    ensureLayerSupportsFilter();
    refreshMapReading({ preserveSelection: false });
  });
});

document.querySelectorAll(".layer-switcher [data-layer]").forEach((button) => {
  button.addEventListener("click", () => {
    setActiveLayer(button.dataset.layer);
    refreshMapReading();
  });
});

document.querySelector("#cardClose").addEventListener("click", () => {
  featureCard.classList.add("closed");
  markerLayers.forEach((marker) => marker.getElement()?.classList.remove("is-active"));
});

document.querySelectorAll("#identityButton, #mobileIdentity").forEach((button) => {
  button.addEventListener("click", () => {
    renderSymbolOptions();
    openModal(identityModal);
  });
});

document.querySelectorAll("#addPinButton, #mobileAdd").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".map-section").scrollIntoView({ behavior: "smooth" });
    startPlacement();
  });
});

document.querySelector("#cancelPlacement").addEventListener("click", cancelPlacement);

document.querySelector("#useMapCentre").addEventListener("click", () => {
  const centre = map.getCenter();
  selectedLocation = { lat: centre.lat, lng: centre.lng };
  updateLocationStatus();
  showToast("Using the centre of the visible map");
});

document.querySelectorAll("[data-close-modal]").forEach((button) => {
  button.addEventListener("click", () => closeModal(button.closest(".modal-backdrop")));
});

document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) closeModal(backdrop);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    cancelPlacement();
    document.querySelectorAll(".modal-backdrop:not([hidden])").forEach(closeModal);
  }
});

document.querySelector("#saveSymbols").addEventListener("click", () => {
  localStorage.setItem("commonGroundSymbols", JSON.stringify(selectedSymbols));
  updateIdentity();
  closeModal(identityModal);
  showToast(selectedSymbols.length ? "Your symbols are saved" : "You can choose symbols anytime");
});

document.querySelector("#pinForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const type = document.querySelector("#pinType").value;
  const customPin = {
    id: Date.now(),
    type,
    title: document.querySelector("#pinName").value.trim(),
    description: document.querySelector("#pinDescription").value.trim(),
    host: document.querySelector("#pinHost").value.trim(),
    distance: "Added in Shannon",
    note: "Shared by\na neighbour",
    source: "user",
    lat: selectedLocation.lat,
    lng: selectedLocation.lng,
  };

  pins.push(customPin);
  localStorage.setItem(
    "commonGroundPins",
    JSON.stringify(pins.filter((pin) => pin.id > 1000)),
  );
  currentFilter = "all";
  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.filter === "all");
  });
  selectedPinId = customPin.id;
  refreshMapReading();
  selectPin(customPin.id, true);
  event.target.reset();
  closeModal(pinModal);
  showToast("Your contribution is now on the Shannon map");
});

document.querySelector("#locate").addEventListener("click", () => {
  if (!navigator.geolocation) {
    showToast("Location is not available in this browser");
    return;
  }

  showToast("Finding your location...");
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      const latlng = [coords.latitude, coords.longitude];
      map.setView(latlng, 16);
      if (userLocationLayer) userLocationLayer.remove();
      userLocationLayer = L.circleMarker(latlng, {
        radius: 8,
        color: "#173b3f",
        weight: 3,
        fillColor: "#d6e65e",
        fillOpacity: 1,
      }).addTo(map).bindTooltip("You are here").openTooltip();
    },
    () => showToast("We could not access your location"),
    { enableHighAccuracy: true, timeout: 8000 },
  );
});

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    const view = button.dataset.view;
    document.querySelectorAll("[data-view]").forEach((item) => {
      item.classList.toggle("active", item.dataset.view === view);
    });

    if (view !== "map") {
      const filter = view === "gatherings" ? "event" : "trail";
      document.querySelector(`[data-filter="${filter}"]`).click();
    }

    document.querySelector(".map-section").scrollIntoView({ behavior: "smooth" });
  });
});

refreshMapReading();
renderSymbolOptions();
updateIdentity();
updateLocationStatus();

setTimeout(() => map.invalidateSize(), 0);
