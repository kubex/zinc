import ZnSplitInput from './split-input.component';

export * from './split-input.component';
export default ZnSplitInput;

ZnSplitInput.define('zn-split-input');

declare global {
  interface HTMLElementTagNameMap {
    'zn-split-input': ZnSplitInput;
  }
}
