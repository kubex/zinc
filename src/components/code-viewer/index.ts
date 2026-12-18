import ZnCodeViewer from './code-viewer.component';

export * from './code-viewer.component';
export default ZnCodeViewer;

ZnCodeViewer.define('zn-code-viewer');

declare global {
  interface HTMLElementTagNameMap {
    'zn-code-viewer': ZnCodeViewer;
  }
}
