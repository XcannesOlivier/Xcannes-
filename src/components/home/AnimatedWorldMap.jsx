import { useEffect, useId, useRef } from 'react';
import {
  NETWORK_CORE_RATIO,
  NETWORK_PALETTE,
  WORLD_MAP_STYLE,
  WORLD_MAP_VIEW_BOX,
  networkHaloStops,
} from './world-map/config.mjs';
import { createNetworkPulses } from './world-map/network-pulses.mjs';
import { createRouteIllumination } from './world-map/route-illumination.mjs';
import networkNodes from './world-map/network-render-data.json';
import networkRoutes from './world-map/network-route-render-data.json';
import styles from './world-map/WorldMapNetwork.module.css';
import landDots from './world-map/silver-premium-dots.json';
import {
  PREMIUM_ARRIVAL,
  PREMIUM_DEPARTURE,
  PREMIUM_ROUTE_ILLUMINATION,
  TRANSACTION_PROFILES,
  TRANSACTION_STYLE,
  TRANSACTION_TIMING,
} from './world-map/transaction-style.mjs';
import { createTransactionTraffic } from './world-map/transaction-traffic.mjs';

export default function AnimatedWorldMap({ className }) {
  const svgRef = useRef(null);
  const gradientId = `world-map-silver-${useId()}`;
  const { width, height, value } = WORLD_MAP_VIEW_BOX;
  const { dotDiameter, dotSpacing, gradient } = WORLD_MAP_STYLE;
  const { stops, ...gradientCoordinates } = gradient;

  useEffect(() => {
    const svg = svgRef.current;
    const pulses = createNetworkPulses(svg, { departure: PREMIUM_DEPARTURE, arrival: PREMIUM_ARRIVAL });
    const illumination = createRouteIllumination(svg, PREMIUM_ROUTE_ILLUMINATION, gradientId);
    const traffic = createTransactionTraffic(
      svg,
      {
        style: TRANSACTION_STYLE,
        timing: TRANSACTION_TIMING,
        profiles: { b: TRANSACTION_PROFILES.b },
      },
      {
        departureFeedback: pulses.departureFeedback,
        routeIllumination: illumination,
        oppositeDirectionWeight: PREMIUM_ROUTE_ILLUMINATION.oppositeDirectionWeight,
      },
    );
    return () => {
      traffic.destroy();
      pulses.destroy();
      illumination.destroy();
    };
  }, [gradientId]);

  return (
    <div className={styles.viewport} aria-hidden="true">
      <svg
        ref={svgRef}
        aria-hidden="true"
        className={className}
        width={width}
        height={height}
        viewBox={value}
        style={{ display: 'block', width: '100%', height: 'auto' }}
      >
        <defs>
          <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" {...gradientCoordinates}>
            {stops.map(({ offset, color, opacity }) => (
              <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />
            ))}
          </linearGradient>
          {[1, 2, 3, 4].map(level => (
            <radialGradient key={level} id={`${gradientId}-halo-${level}`}>
              {networkHaloStops(level).map(({ offset, color, opacity }) => (
                <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />
              ))}
            </radialGradient>
          ))}
        </defs>
        <g id="world-map-base">
          <path
            d={landDots.path}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={dotDiameter}
            strokeLinecap="round"
            strokeDasharray={`0 ${dotSpacing}`}
          />
        </g>
        <g id="network-routes" className={styles.layer}>
          {networkRoutes.map(route => (
            <path
              key={route.id}
              id={route.id}
              data-level={route.level}
              data-from={route.from}
              data-to={route.to}
              d={route.path}
              fill="none"
              stroke={route.color}
              strokeWidth={route.strokeWidth}
              strokeOpacity={route.opacity}
              strokeLinecap="round"
            />
          ))}
        </g>
        <g id="network-glows" className={styles.layer}>
          {networkNodes.map(node => (
            <circle
              key={node.id}
              data-node-id={node.id}
              cx={node.x}
              cy={node.y}
              r={node.haloRadius}
              fill={`url(#${gradientId}-halo-${node.level})`}
              opacity={node.haloOpacity}
            />
          ))}
        </g>
        <g id="network-nodes" className={styles.layer}>
          {networkNodes.map(node => (
            <g key={node.id} data-node-id={node.id} data-level={node.level} opacity={node.brightness}>
              <circle cx={node.x} cy={node.y} r={node.radius} fill={node.color} />
              {node.level === 1 && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={Number((node.radius * NETWORK_CORE_RATIO).toFixed(5))}
                  fill={NETWORK_PALETTE.core}
                />
              )}
            </g>
          ))}
        </g>
        <g id="transaction-particles" />
      </svg>
    </div>
  );
}
