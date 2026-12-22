(function (root) {
  'use strict';
  function calculate(revenue, order, leadRate, prospectRate) {
    if (![revenue, order, leadRate, prospectRate].every(Number.isFinite) || revenue < 0 || order <= 0 || leadRate <= 0 || leadRate > 100 || prospectRate <= 0 || prospectRate > 100) throw new RangeError('Invalid inputs');
    // Keep exact intermediate results; round displayed headcounts upwards.
    const customers = revenue / order;
    const leads = customers * 100 / leadRate;
    const prospects = leads * 100 / prospectRate;
    if (!Number.isFinite(prospects) || prospects > Number.MAX_SAFE_INTEGER) throw new RangeError('Result too large');
    return { customers, leads, prospects };
  }
  function monthsBetween(start, end) {
    const a = new Date(start + 'T00:00:00Z');
    const b = new Date(end + 'T00:00:00Z');
    if (!Number.isFinite(+a) || !Number.isFinite(+b) || b < a) throw new RangeError('Invalid dates');
    const months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth();
    return Math.max(1, months + (b.getUTCDate() > a.getUTCDate() ? 1 : 0));
  }
  const api = { calculate, monthsBetween };
  if (typeof module !== 'undefined') module.exports = api;
  else root.LeadCalculator = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
