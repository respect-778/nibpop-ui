// Times are seconds from the beginning of the 6 s cut. Units are world pixels.
const approach = {
  scale: .66, joint: 916, startX: 1580, stopX: 166, stop: 5,
  x(t) {
    const f = Math.max(0, (this.stop-t)/(this.stop-3));
    return this.stopX+(this.startX-this.stopX)*f*f;
  },
  speed(t) { return Math.max(0,(this.stop-t)/(this.stop-3)) },
  wheelTime(offset) {
    const travel = this.joint-this.stopX-offset*this.scale;
    if (travel<0) return Infinity;
    return this.stop-(this.stop-3)*Math.sqrt(travel/(this.startX-this.stopX));
  },
  unlock: 5.12, open: 5.24, opened: 5.79
};
if (typeof module!=='undefined') module.exports=approach;
