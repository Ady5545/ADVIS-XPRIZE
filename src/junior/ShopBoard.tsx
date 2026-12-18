import React, { useState } from 'react';
import type { CoinValue, ShopItem, ShopVisual } from './shop.mts';
import './shop.css';

const COIN_VALUES: readonly CoinValue[] = [1, 2, 5, 10];


function sumCoins(coins: readonly CoinValue[]): number {
  return coins.reduce((total, coin) => total + coin, 0);
}

function canonicalChange(amount: number): CoinValue[] {
  let remaining = Math.max(0, Math.round(amount));
  const coins: CoinValue[] = [];
  for (const denom of [10, 5, 2, 1] as const) {
    while (remaining >= denom) {
      coins.push(denom);
      remaining -= denom;
    }
  }
  return coins;
}

function CoinSvg({ value, decorative = false }: { value: CoinValue; decorative?: boolean }) {
  const outer = value === 10 ? 28 : value === 5 ? 25 : value === 2 ? 23 : 21;
  const fill = value === 10 ? '#f6cc63' : value === 5 ? '#fbe08a' : value === 2 ? '#e4f1ee' : '#eef3f8';
  const stroke = value === 10 ? '#835812' : value === 5 ? '#855b14' : value === 2 ? '#376762' : '#506680';
  return (
    <svg
      className="jr-shop-coin"
      data-coin={value}
      viewBox="0 0 64 64"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : '₹' + value + ' coin'}
      aria-hidden={decorative || undefined}
      focusable={decorative ? 'false' : undefined}
    >
      <circle cx="32" cy="34" r={outer} fill={stroke} opacity=".18" />
      <circle cx="32" cy="32" r={outer} fill={fill} stroke={stroke} strokeWidth="2.8" />
      {value === 10 && <circle cx="32" cy="32" r="18" fill="#eef3f8" stroke="#586f87" strokeWidth="2" />}
      {value === 5 && <circle cx="32" cy="32" r="20" fill="none" stroke={stroke} strokeWidth="1.6" strokeDasharray="3 3" />}
      {value === 2 && <circle cx="32" cy="32" r="18" fill="none" stroke={stroke} strokeWidth="1.4" strokeDasharray="5 2.5" />}
      {value === 1 && <circle cx="32" cy="32" r="16" fill="none" stroke={stroke} strokeWidth="1.4" />}
      <text x="32" y="38" textAnchor="middle" fill="#1d3152" fontSize={value === 10 ? '15' : '16'} fontWeight="850">
        ₹{value}
      </text>
    </svg>
  );
}

function ItemArt({ item }: { item: ShopItem }) {
  return (
    <svg className="jr-shop-item-art" viewBox="0 0 72 72" aria-hidden="true" focusable="false">
      {item === 'pencil' && (
        <g transform="rotate(-32 36 36)">
          <rect x="13" y="29" width="9" height="14" rx="3" fill="#f29191" stroke="#7d3b3b" strokeWidth="2.2" />
          <rect x="21" y="29" width="6" height="14" fill="#d9e2ec" stroke="#4f647a" strokeWidth="2" />
          <rect x="27" y="29" width="24" height="14" fill="#ffd166" stroke="#8f6118" strokeWidth="2.2" />
          <path d="M51 29 63 36 51 43Z" fill="#f3d2a2" stroke="#8f6118" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M58 33.1 63 36 58 38.9Z" fill="#23324c" />
        </g>
      )}
      {item === 'notebook' && (
        <>
          <rect x="17" y="10" width="40" height="52" rx="6" fill="#7fc8d8" stroke="#2d6375" strokeWidth="2.6" />
          <rect x="28" y="20" width="22" height="14" rx="3" fill="#fffdf8" stroke="#2d6375" strokeWidth="1.8" />
          <path d="M32 25h14M32 29h10" stroke="#4f647a" strokeWidth="2" strokeLinecap="round" />
          {[18, 28, 38, 48, 56].map(y => (
            <path key={y} d={'M12 ' + y + 'h8'} stroke="#2d6375" strokeWidth="3" strokeLinecap="round" />
          ))}
        </>
      )}
      {item === 'crayons' && (
        <>
          <path d="M17 30V14l5-6 5 6v16Z" fill="#ef6f6c" stroke="#7d3635" strokeWidth="2" strokeLinejoin="round" />
          <path d="M27 30V11l5-6 5 6v19Z" fill="#ffcf56" stroke="#8a6016" strokeWidth="2" strokeLinejoin="round" />
          <path d="M37 30V13l5-6 5 6v17Z" fill="#68c28d" stroke="#2a6b48" strokeWidth="2" strokeLinejoin="round" />
          <path d="M47 30V16l5-6 5 6v14Z" fill="#73b3e8" stroke="#2f5e88" strokeWidth="2" strokeLinejoin="round" />
          <rect x="14" y="28" width="44" height="33" rx="5" fill="#fff3cf" stroke="#8f6218" strokeWidth="2.5" />
          <rect x="21" y="37" width="30" height="14" rx="4" fill="#ffe08a" stroke="#8f6218" strokeWidth="1.8" />
        </>
      )}
    </svg>
  );
}

export function ShopBoard({ visual, interactive, revealed }: {
  visual: ShopVisual;
  interactive: boolean;
  revealed: boolean;
}) {
  const [placed, setPlaced] = useState<CoinValue[]>([]);
  const paidTotal = sumCoins(visual.paid);
  const changeTarget = Math.max(0, paidTotal - visual.price);
  // Allow even an all-₹1 solution without hinting at the target.
  const coinLimit = paidTotal;
  const solution = interactive && sumCoins(placed) === changeTarget ? placed : canonicalChange(changeTarget);
  const shownCoins = revealed ? solution : interactive ? placed : [];
  const shownTotal = sumCoins(shownCoins);

  const statusText = revealed
    ? 'Change is ₹' + changeTarget + ': ' + (solution.length ? solution.map(c => '₹' + c).join(', ') : '₹0') + '.'
    : interactive
      ? (placed.length
        ? 'Your change tray has ₹' + shownTotal + ' (' + placed.map(c => '₹' + c).join(', ') + ').'
        : 'Your change tray is empty.')
      : '';

  return (
    <div className="jr-shop" aria-label={visual.itemLabel + ', costs ₹' + visual.price + ', paid ₹' + paidTotal}>
      <div className="jr-shop-counter">
        <div className="jr-shop-card jr-shop-item">
          <ItemArt item={visual.item} />
          <div className="jr-shop-meta">
            <span className="jr-shop-label">{visual.itemLabel}</span>
            <strong className="jr-shop-price">Price ₹{visual.price}</strong>
          </div>
        </div>
        <div className="jr-shop-card jr-shop-paid">
          <div className="jr-shop-paid-head">
            <span className="jr-shop-label">You paid</span>
            <strong className="jr-shop-paid-total">₹{paidTotal}</strong>
          </div>
          <div className="jr-shop-paid-coins">
            {visual.paid.map((coin, index) => (
              <CoinSvg key={index} value={coin} />
            ))}
          </div>
        </div>
      </div>

      <div className={'jr-shop-tray' + (revealed ? ' jr-shop-tray-revealed' : '')} data-revealed={revealed ? 'true' : undefined}>
        <div className="jr-shop-tray-head">
          <span>{revealed || !interactive ? 'Change' : 'Your change'}</span>
          <strong>{revealed ? '₹' + changeTarget : interactive ? '₹' + shownTotal : '?'}</strong>
        </div>
        {revealed && (
          <p className="jr-shop-equation">₹{paidTotal} − ₹{visual.price} = ₹{changeTarget}</p>
        )}
        {shownCoins.length > 0 ? (
          <div className="jr-shop-tray-coins" aria-label={revealed ? 'Change coins' : 'Placed coins'}>
            {shownCoins.map((coin, index) => (
              <CoinSvg key={index} value={coin} />
            ))}
          </div>
        ) : (
          <p className="jr-shop-empty">
            {interactive ? 'Tap coins below to count out the change.' : 'Think about how much change is needed.'}
          </p>
        )}
      </div>

      <div role="status" className="jr-shop-status">{statusText}</div>

      {interactive && !revealed && (
        <div className="jr-shop-controls" role="group" aria-label="Add coins for change">
          <div className="jr-shop-coin-buttons">
            {COIN_VALUES.map(value => (
              <button
                key={value}
                type="button"
                className="jr-shop-coin-btn"
                disabled={placed.length >= coinLimit}
                aria-label={'Add ₹' + value + ' coin'}
                onClick={() => setPlaced(old => (old.length >= coinLimit ? old : [...old, value]))}
              >
                <CoinSvg value={value} decorative />
                <span>+₹{value}</span>
              </button>
            ))}
          </div>
          <div className="jr-shop-edit-buttons">
            <button
              type="button"
              className="jr-shop-undo"
              disabled={placed.length === 0}
              onClick={() => setPlaced(old => old.slice(0, -1))}
            >
              Undo
            </button>
            <button
              type="button"
              className="jr-shop-clear"
              disabled={placed.length === 0}
              onClick={() => setPlaced([])}
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
