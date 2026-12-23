declare module "utilities/base-path" {
    /** Sets the library's base path to the specified directory */
    export function setBasePath(path: string): void;
    /**
     * Gets the library's base path.
     *
     * The base path is used to load assets such as icons and images, so it needs to be set for components to work properly.
     * By default, this script will look for a script ending in zinc.js or zinc-autoloader.js and set the base path
     * to the directory that contains that file. To override this behavior, you can add the data-zinc attribute to any
     * script on the page (it probably makes the most sense to attach it to the Zinc script, but it could also be on a
     * bundle). The value can be a local folder, or it can point to a CORS-enabled endpoint such as a CDN.
     *
     *   <script src="bundle.js" data-zinc="/custom/base/path"></script>
     *
     * Alternatively, you can set the base path manually using the exported setBasePath() function.
     *
     * @param subpath - An optional path to append to the base path.
     */
    export function getBasePath(subpath?: string): string;
}
declare module "zinc-autoloader" {
    /**
     * Checks a node for undefined elements and attempts to register them
     */
    export function discover(root: Element | ShadowRoot): Promise<void>;
}
declare module "internal/tabbable" {
    /**
     * Returns the first and last bounding elements that are tabbable. This is more performant than checking every single
     * element because it short-circuits after finding the first and last ones.
     */
    export function getTabbableBoundary(root: HTMLElement | ShadowRoot): {
        start: HTMLElement;
        end: HTMLElement;
    };
    export function getTabbableElements(root: HTMLElement | ShadowRoot): HTMLElement[];
}
declare module "internal/theme" {
    import { SignalWatcher } from '@lit-labs/signals';
    export const themeSignal: import("@lit-labs/signals").Signal.State<string>;
    export const modeSignal: import("@lit-labs/signals").Signal.State<string>;
    export function installThemeListener(): void;
    export { SignalWatcher };
}
declare module "internal/event" {
    export type EventTypeRequiresDetail<T> = T extends keyof GlobalEventHandlersEventMap ? GlobalEventHandlersEventMap[T] extends CustomEvent<Record<PropertyKey, unknown>> ? GlobalEventHandlersEventMap[T] extends CustomEvent<Record<PropertyKey, never>> ? never : Partial<GlobalEventHandlersEventMap[T]['detail']> extends GlobalEventHandlersEventMap[T]['detail'] ? never : T : never : never;
    export type EventTypeDoesNotRequireDetail<T> = T extends keyof GlobalEventHandlersEventMap ? GlobalEventHandlersEventMap[T] extends CustomEvent<Record<PropertyKey, unknown>> ? GlobalEventHandlersEventMap[T] extends CustomEvent<Record<PropertyKey, never>> ? T : Partial<GlobalEventHandlersEventMap[T]['detail']> extends GlobalEventHandlersEventMap[T]['detail'] ? T : never : T : T;
    export type EventTypesWithRequiredDetail = {
        [EventType in keyof GlobalEventHandlersEventMap as EventTypeRequiresDetail<EventType>]: true;
    };
    export type EventTypesWithoutRequiredDetail = {
        [EventType in keyof GlobalEventHandlersEventMap as EventTypeDoesNotRequireDetail<EventType>]: true;
    };
    type WithRequired<T, K extends keyof T> = T & {
        [P in K]-?: T[P];
    };
    export type ZincEventInit<T> = T extends keyof GlobalEventHandlersEventMap ? GlobalEventHandlersEventMap[T] extends CustomEvent<Record<PropertyKey, unknown>> ? GlobalEventHandlersEventMap[T] extends CustomEvent<Record<PropertyKey, never>> ? CustomEventInit<GlobalEventHandlersEventMap[T]['detail']> : Partial<GlobalEventHandlersEventMap[T]['detail']> extends GlobalEventHandlersEventMap[T]['detail'] ? CustomEventInit<GlobalEventHandlersEventMap[T]['detail']> : WithRequired<CustomEventInit<GlobalEventHandlersEventMap[T]['detail']>, 'detail'> : CustomEventInit : CustomEventInit;
    export type GetCustomEventType<T> = T extends keyof GlobalEventHandlersEventMap ? GlobalEventHandlersEventMap[T] extends CustomEvent<unknown> ? GlobalEventHandlersEventMap[T] : CustomEvent<unknown> : CustomEvent<unknown>;
    export type ValidEventTypeMap = EventTypesWithRequiredDetail | EventTypesWithoutRequiredDetail;
    export function waitForEvent(el: HTMLElement, eventName: string): Promise<void>;
}
declare module "internal/zinc-element" {
    import { LitElement, type PropertyValues } from "lit";
    import type { EventTypeDoesNotRequireDetail, EventTypeRequiresDetail, EventTypesWithoutRequiredDetail, EventTypesWithRequiredDetail, GetCustomEventType, ZincEventInit } from "internal/event";
    import type { SignalWatcherApi } from "@lit-labs/signals";
    type Constructor<T = NonNullable<unknown>> = new (...args: any[]) => T;
    const ZincElementBase: typeof LitElement & Constructor<SignalWatcherApi>;
    export default class ZincElement extends ZincElementBase {
        dir: string;
        lang: string;
        t: string;
        m: string;
        protected willUpdate(changed: PropertyValues): void;
        static define(name: string, elementConstructor?: typeof ZincElement, options?: ElementDefinitionOptions): void;
        static dependencies: Record<string, typeof ZincElement>;
        constructor();
        emit<T extends string & keyof EventTypesWithoutRequiredDetail>(name: EventTypeDoesNotRequireDetail<T>, options?: ZincEventInit<T> | undefined): GetCustomEventType<T>;
        emit<T extends string & keyof EventTypesWithRequiredDetail>(name: EventTypeRequiresDetail<T>, options?: ZincEventInit<T>): GetCustomEventType<T>;
    }
    export interface ZincFormControl extends ZincElement {
        name: string;
        value: unknown;
        disabled?: boolean;
        defaultValue?: unknown;
        defaultChecked?: boolean;
        form?: string;
        storeKey?: string;
        pattern?: string;
        min?: number | string | Date;
        max?: number | string | Date;
        step?: number | 'any';
        required?: boolean;
        minlength?: number;
        maxlength?: number;
        readonly validity: ValidityState;
        readonly validationMessage: string;
        checkValidity: () => boolean;
        getForm: () => HTMLFormElement | null;
        reportValidity: () => boolean;
        setCustomValidity: (message: string) => void;
    }
}
declare module "internal/form-navigation" {
    export class FormNavigationController {
        private readonly form;
        constructor(form: HTMLFormElement);
        private handleKeyDown;
        private shouldSkipEnterKey;
        private shouldExcludeFromNavigation;
        private isSelectOption;
        private findParentSelect;
        private findParentGroup;
        private getGroupItems;
        private focusNextInGroup;
        private focusPreviousInGroup;
        private areRequiredFieldsFilled;
        private getNavigableControls;
        private findCurrentControlIndex;
        private focusNextControl;
        private focusPreviousControl;
        private submitForm;
        destroy(): void;
    }
    /**
     * Gets or creates a FormNavigationController for the given form
     */
    export function getFormNavigationController(form: HTMLFormElement): FormNavigationController;
}
declare module "utilities/query" {
    /**
     * Builds a valid `#id` selector. Ids can legally contain characters that CSS treats as syntax (`&`, `.`, `:`,
     * a leading digit), so they must be escaped before being used in `querySelector`/`matches`.
     */
    export function idSelector(id: string): string;
    export function deepQuery<T extends Element = Element>(selector: string, root?: Document | ShadowRoot | Element): T | null;
    export function deepQueryAll<T extends Element = Element>(selector: string, root?: Document | ShadowRoot | Element, out?: T[]): T[];
    export function deepQuerySelectorAll(selector: string, element: Element, stopSelector: string): Element[];
}
declare module "internal/storage" {
    export class Store {
        storage: Storage;
        prefix: string;
        ttl: number;
        constructor(storage: Storage, prefix: string, ttl?: number);
        get(key: string): null | string;
        stripTtl(value: string | null): null | string;
        setWithTTL(key: string, value: string, ttl: number): void;
        set(key: string, value: string): void;
        remove(key: string): void;
        cleanup(): void;
    }
}
declare module "internal/form" {
    import type { ReactiveController, ReactiveControllerHost } from "lit";
    import type { ZincFormControl } from "internal/zinc-element";
    import type Button from "components/button/index";
    export const formCollections: WeakMap<HTMLFormElement, Set<ZincFormControl>>;
    /** Trims a control's string value in place, so what's shown matches what's submitted. */
    export function trimControlValue(control: Element & {
        value?: unknown;
        type?: string;
        input?: unknown;
    }): void;
    export function clearFormStoreValues(formOrStoreKey: HTMLFormElement | string): void;
    export interface FormControlControllerOptions {
        /** A function that returns the form containing the form control. */
        form: (input: ZincFormControl) => HTMLFormElement | null;
        /** A function that returns the form control's name, which will be submitted with the form data. */
        name: (input: ZincFormControl) => string;
        /** A function that returns the form control's current value. */
        value: (input: ZincFormControl) => unknown | unknown[];
        /** A function that returns the form control's default value. */
        defaultValue: (input: ZincFormControl) => unknown | unknown[];
        /** A function that returns the form control's current disabled state. If disabled, the value won't be submitted. */
        disabled: (input: ZincFormControl) => boolean;
        /**
         * A function that maps to the form control's reportValidity() function. When the control is invalid, this will
         * prevent submission and trigger the browser's constraint violation warning.
         */
        reportValidity: (input: ZincFormControl) => boolean;
        /**
         * A function that maps to the form control's `checkValidity()` function. When the control is invalid, this will return false.
         *   this is helpful is you want to check validation without triggering the native browser constraint violation warning.
         */
        checkValidity: (input: ZincFormControl) => boolean;
        /** A function that sets the form control's value */
        setValue: (input: ZincFormControl, value: unknown) => void;
        /**
         * An array of event names to listen to. When all events in the list are emitted, the control will receive validity
         * states such as user-valid and user-invalid.user interacted validity states. */
        assumeInteractionOn: string[];
    }
    export class FormControlController implements ReactiveController {
        host: ZincFormControl & ReactiveControllerHost;
        form?: HTMLFormElement | null;
        options: FormControlControllerOptions;
        constructor(host: ReactiveControllerHost & ZincFormControl, options?: Partial<FormControlControllerOptions>);
        hostConnected(): Promise<void>;
        hostDisconnected(): void;
        hostUpdated(): void;
        private attachForm;
        private detachForm;
        private handleFormData;
        private handleFormSubmit;
        private enableSubmit;
        private handleFormReset;
        private handleInteraction;
        private attachFormPersistence;
        private detachFormPersistence;
        private restorePersistedValue;
        private persistHostValue;
        private checkFormValidity;
        private reportFormValidity;
        private setUserInteracted;
        private doAction;
        /** Returns the associated `<form>` element, if one exists. */
        getForm(): HTMLFormElement | null;
        /** Resets the form, restoring all the control to their default value */
        reset(submitter?: HTMLInputElement | Button): void;
        /** Submits the form, triggering validation and form data injection. */
        submit(submitter?: HTMLInputElement | Button): void;
        /**
         * Synchronously sets the form control's validity. Call this when you know the future validity but need to update
         * the host element immediately, i.e. before Lit updates the component in the next update.
         */
        setValidity(isValid: boolean): void;
        /**
         * Updates the form control's validity based on the current value of `host.validity.valid`. Call this when anything
         * that affects constraint validation changes so the component receives the correct validity states.
         */
        updateValidity(): void;
        /**
         * Dispatches a non-bubbling, cancelable custom event of type `zn-invalid`.
         * If the `zm-invalid` event will be cancelled then the original `invalid`
         * event (which may have been passed as argument) will also be cancelled.
         * If no original `invalid` event has been passed then the `zn-invalid`
         * event will be cancelled before being dispatched.
         */
        emitInvalidEvent(originalInvalidEvent?: Event): void;
    }
    export const validValidityState: ValidityState;
    export const customErrorValidityState: ValidityState;
    export const valueMissingValidityState: ValidityState;
}
declare module "internal/slot" {
    import type { ReactiveController, ReactiveControllerHost } from 'lit';
    /** A reactive controller that determines when slots exist. */
    export class HasSlotController implements ReactiveController {
        host: ReactiveControllerHost & Element;
        slotNames: string[];
        constructor(host: ReactiveControllerHost & Element, ...slotNames: string[]);
        private hasDefaultSlot;
        private hasNamedSlot;
        test(slotName: string): boolean;
        hostConnected(): void;
        hostDisconnected(): void;
        getSlot(slotName: string): Element;
        getDefaultSlot(): HTMLElement[];
        getSlots(slotName: string): NodeListOf<HTMLElement>;
        private handleSlotChange;
    }
    /**
     * Given a slot, this function iterates over all of its assigned element and text nodes and returns the concatenated
     * HTML as a string. This is useful because we can't use slot.innerHTML as an alternative.
     */
    export function getInnerHTML(slot: HTMLSlotElement): string;
    /**
     * Given a slot, this function iterates over all of its assigned text nodes and returns the concatenated text as a
     * string. This is useful because we can't use slot.textContent as an alternative.
     */
    export function getTextContent(slot: HTMLSlotElement | undefined | null): string;
}
declare module "internal/watch" {
    import type { LitElement } from "lit";
    type UpdateHandler = (prev?: unknown, next?: unknown) => void;
    type NonUndefined<T> = T extends undefined ? never : T;
    type UpdateHandlerFunctionKeys<T extends object> = {
        [K in keyof T]-?: NonUndefined<T[K]> extends UpdateHandler ? K : never;
    }[keyof T];
    interface WatchOptions {
        /**
         * If true, will only start watching after the initial update/render
         */
        waitUntilFirstUpdate?: boolean;
    }
    /**
     * Runs when observed properties change, e.g. @property or @state, but before the component updates. To wait for an
     * update to complete after a change occurs, use `await this.updateComplete` in the handler. To start watching after the
     * initial update, set `{ waitUntilFirstUpdate: true }` or `this.hasUpdated` in the handler.
     *
     * Usage:
     *
     * ```ts
     * @watch('propName')
     * handlePropChanges(oldValue, newValue) {...}
     * ```
     *
     * @param propertyName
     * @param options
     */
    export function watch(propertyName: string | string[], options?: WatchOptions): <ElemClass extends LitElement>(proto: ElemClass, decoratedFnName: UpdateHandlerFunctionKeys<ElemClass>) => void;
}
declare module "utilities/top-layer-manager" {
    class TopLayerManager {
        private openDropdowns;
        private openTooltips;
        registerDropdown(el: HTMLElement): void;
        unregisterDropdown(el: HTMLElement): void;
        isDropdownOpen(): boolean;
        registerTooltip(el: HTMLElement): void;
        unregisterTooltip(el: HTMLElement): void;
        isTooltipOpen(): boolean;
    }
    const topLayerManager: TopLayerManager;
    export default topLayerManager;
}
declare module "utilities/navigation" {
    export function setNavigationCollapsed(collapsed: boolean): void;
    /** The shell's sidebar state, or undefined while no shell has set one, leaving an element's own `collapsed` alone. */
    export function isNavigationCollapsed(): boolean | undefined;
    /** Calls back with each change to the shared state; returns the function that stops it. */
    export function onNavigationCollapse(callback: (collapsed: boolean) => void): () => void;
}
declare module "translations/en" {
    import { type Translation } from "utilities/localize";
    const translation: Translation;
    export default translation;
}
declare module "utilities/localize" {
    import { LocalizeController as DefaultLocalizationController } from '@shoelace-style/localize';
    import type { Translation as DefaultTranslation } from '@shoelace-style/localize';
    export class LocalizeController extends DefaultLocalizationController<Translation> {
    }
    export { registerTranslation } from '@shoelace-style/localize';
    export interface Translation extends DefaultTranslation {
        $code: string;
        $name: string;
        $dir: 'ltr' | 'rtl';
        onChange: string;
        hidePassword: string;
        showPassword: string;
        clearEntry: string;
        numOptionsSelected: (num: number) => string;
        fileButtonText: string;
        fileButtonTextMultiple: string;
        folderButtonText: string;
        folderDragDrop: string;
        fileDragDrop: string;
        numFilesSelected: (num: number) => string;
    }
}
declare module "events/zn-reposition" {
    export type ZnRepositionEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-reposition': ZnRepositionEvent;
        }
    }
}
declare module "components/popup/popup.component" {
    import "events/zn-reposition";
    import ZincElement from "internal/zinc-element";
    import type { CSSResultGroup } from 'lit';
    export interface VirtualElement {
        getBoundingClientRect: () => DOMRect;
        contextElement?: Element;
    }
    /**
     * @summary Popups anchor a floating element to another element; dropdown and tooltip are built on them.
     * @documentation https://zinc.style/components/popup
     * @status experimental
     * @since 1.0
     *
     * @event zn-reposition - Emitted each time the popup is positioned.
     *
     * @slot - The default slot.
     */
    export default class ZnPopup extends ZincElement {
        static styles: CSSResultGroup;
        private anchorEl;
        private cleanup;
        /** A reference to the internal popup container. Useful for animating and styling the popup with JavaScript. */
        popup: HTMLElement;
        private arrowEl;
        /**
         * The element the popup will be anchored to. If the anchor lives outside of the popup, you can provide the anchor
         * element `id`, a DOM element reference, or a `VirtualElement`. If the anchor lives inside the popup, use the
         * `anchor` slot instead.
         */
        anchor: Element | string | VirtualElement;
        /**
         * Activates the positioning logic and shows the popup. When this attribute is removed, the positioning logic is torn
         * down and the popup will be hidden.
         */
        active: boolean;
        /**
         * The preferred placement of the popup. Note that the actual placement will vary as configured to keep the
         * panel inside the viewport.
         */
        placement: 'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end' | 'right' | 'right-start' | 'right-end' | 'left' | 'left-start' | 'left-end';
        /**
         * Determines how the popup is positioned. The `absolute` strategy works well in most cases, but if overflow is
         * clipped, using a `fixed` position strategy can often workaround it.
         */
        strategy: 'absolute' | 'fixed';
        /** The distance in pixels from which to offset the panel away from its anchor. */
        distance: number;
        /** The distance in pixels from which to offset the panel along its anchor. */
        skidding: number;
        /**
         * Attaches an arrow to the popup. The arrow's size and color can be customized using the `--arrow-size` and
         * `--arrow-color` custom properties. For additional customizations, you can also target the arrow using
         * `::part(arrow)` in your stylesheet.
         */
        arrow: boolean;
        /**
         * The placement of the arrow. The default is `anchor`, which will align the arrow as close to the center of the
         * anchor as possible, considering available space and `arrow-padding`. A value of `start`, `end`, or `center` will
         * align the arrow to the start, end, or center of the popover instead.
         */
        arrowPlacement: 'start' | 'end' | 'center' | 'anchor';
        /**
         * The amount of padding between the arrow and the edges of the popup. If the popup has a border-radius, for example,
         * this will prevent it from overflowing the corners.
         */
        arrowPadding: number;
        /**
         * When set, placement of the popup will flip to the opposite site to keep it in view. You can use
         * `flipFallbackPlacements` to further configure how the fallback placement is determined.
         */
        flip: boolean;
        /**
         * If the preferred placement doesn't fit, popup will be tested in these fallback placements until one fits. Must be a
         * string of any number of placements separated by a space, e.g. "top bottom left". If no placement fits, the flip
         * fallback strategy will be used instead.
         * */
        flipFallbackPlacements: string;
        /**
         * When neither the preferred placement nor the fallback placements fit, this value will be used to determine whether
         * the popup should be positioned using the best available fit based on available space or as it was initially
         * preferred.
         */
        flipFallbackStrategy: 'best-fit' | 'initial';
        /**
         * The flip boundary describes clipping element(s) that overflow will be checked relative to when flipping. By
         * default, the boundary includes overflow ancestors that will cause the element to be clipped. If needed, you can
         * change the boundary by passing a reference to one or more elements to this property, or an empty array to check
         * against the viewport only.
         */
        flipBoundary: Element | Element[];
        /** The amount of padding, in pixels, to exceed before the flip behavior will occur. */
        flipPadding: number;
        /**
         * Stay on the preferred side while at least this many pixels fit there, rather than flipping whenever the whole popup
         * doesn't. Pair with `auto-size` so the popup shrinks into the space.
         */
        flipMinSize: number;
        /** Moves the popup along the axis to keep it in view when clipped. */
        shift: boolean;
        /**
         * The shift boundary describes clipping element(s) that overflow will be checked relative to when shifting. By
         * default, the boundary includes overflow ancestors that will cause the element to be clipped. If needed, you can
         * change the boundary by passing a reference to one or more elements to this property, or an empty array to check
         * against the viewport only.
         */
        shiftBoundary: Element | Element[];
        /** The amount of padding, in pixels, to exceed before the shift behavior will occur. */
        shiftPadding: number;
        /** When set, this will cause the popup to automatically resize itself to prevent it from overflowing. */
        autoSize: 'horizontal' | 'vertical' | 'both';
        /** Syncs the popup's width or height to that of the anchor element. */
        sync: 'width' | 'height' | 'both';
        /**
         * The auto-size boundary describes clipping element(s) that overflow will be checked relative to when resizing. By
         * default, the boundary includes overflow ancestors that will cause the element to be clipped. If needed, you can
         * change the boundary by passing a reference to one or more elements to this property.
         */
        autoSizeBoundary: Element | Element[];
        /** The amount of padding, in pixels, to exceed before the auto-size behavior will occur. */
        autoSizePadding: number;
        /**
         * When a gap exists between the anchor and the popup element, this option will add a "hover bridge" that fills the
         * gap using an invisible element. This makes listening for events such as `mouseenter` and `mouseleave` more sane
         * because the pointer never technically leaves the element. The hover bridge will only be drawn when the popover is
         * active.
         */
        hoverBridge: boolean;
        connectedCallback(): Promise<void>;
        disconnectedCallback(): void;
        updated(changedProps: Map<string, unknown>): Promise<void>;
        private handleAnchorChange;
        handleAnchorHover: () => void;
        private start;
        private stop;
        private anchorScrollContainers;
        /** Forces the popup to recalculate and reposition itself. */
        reposition(): void;
        private updateHoverBridge;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/popup/index" {
    import ZnPopup from "components/popup/popup.component";
    export * from "components/popup/popup.component";
    export default ZnPopup;
    global {
        interface HTMLElementTagNameMap {
            'zn-popup': ZnPopup;
        }
    }
}
declare module "components/menu-item/submenu-controller" {
    import { type HasSlotController } from "internal/slot";
    import { type LocalizeController } from "utilities/localize";
    import type { ReactiveController, ReactiveControllerHost } from 'lit';
    import type ZnMenuItem from "components/menu-item/index";
    /** A reactive controller to manage the registration of event listeners for submenus. */
    export class SubmenuController implements ReactiveController {
        private static readonly viewportOnly;
        private static readonly openSubmenus;
        private host;
        private popupRef;
        private enableSubmenuTimer;
        private isConnected;
        private isPopupConnected;
        private skidding;
        private distance;
        private readonly hasSlotController;
        private readonly localize;
        private readonly submenuOpenDelay;
        constructor(host: ReactiveControllerHost & ZnMenuItem, hasSlotController: HasSlotController, localize: LocalizeController);
        hostConnected(): void;
        hostDisconnected(): void;
        hostUpdated(): void;
        private addListeners;
        private removeListeners;
        private handleMouseMove;
        private handleMouseOver;
        private handleSubmenuEntry;
        private handleKeyDown;
        private handleClick;
        private handleFocusOut;
        private handlePopupMouseover;
        private handlePopupReposition;
        private setSubmenuState;
        private enableSubmenu;
        private disableSubmenu;
        private updateSkidding;
        isExpanded(): boolean;
        renderSubmenu(): import("lit-html").TemplateResult<1>;
    }
}
declare module "utilities/sha256" {
    export function sha256(input: string): string;
}
declare module "components/icon/icon.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    export type IconLibrary = "src" | "material" | "material-outlined" | "material-round" | "material-sharp" | "material-two-tone" | "material-symbols-outlined" | "gravatar" | "libravatar" | "avatar" | "brands" | "line" | "lucide" | "flag";
    export type AvatarPresence = 'online' | 'away' | 'busy' | 'meeting' | 'offline';
    export type IconColor = "default" | "primary" | "accent" | "info" | "warning" | "error" | "success" | "white" | "disabled" | "red" | "blue" | "green" | "orange" | "yellow" | "indigo" | "violet" | "pink" | "grey" | (string & Record<never, never>);
    export default class ZnIcon extends ZincElement {
        static styles: CSSResultGroup;
        private _lineIconsAdopted;
        src: string;
        alt: string;
        /** Size in pixels, or one of the avatar sizes `sm` (22), `md` (28), `lg` (40) and `xl` (56). */
        size: number;
        round: boolean;
        tile: boolean;
        depth: boolean;
        library: IconLibrary;
        color: IconColor;
        fill: IconColor;
        padded: boolean;
        blink: boolean;
        squared: boolean;
        /** A live-status dot on an avatar: `online`, `away`, `busy`, `meeting` or `offline`. */
        presence: AvatarPresence;
        /** Draws an avatar as a solid circle even where the theme tints avatars. */
        solid: boolean;
        private static readonly presetColors;
        private isPresetColor;
        gravatarOptions: string;
        defaultLibrary: IconLibrary;
        private libraryAutoSet;
        convertToLibrary(input: string): IconLibrary;
        private convertIndicatorToLibrary;
        connectedCallback(): void;
        protected willUpdate(changedProperties: PropertyValues<this>): void;
        protected getUpdateComplete(): Promise<boolean>;
        private parseSrc;
        private applyHashFragment;
        private normalizeRavatarEmail;
        protected updated(changedProperties: PropertyValues<this>): void;
        private adoptLineIcons;
        render(): import("lit-html").TemplateResult<1>;
        private getAvatarInitials;
        private renderLucideIcon;
        private renderFlagIcon;
        private getLucideIcon;
        private toPascalCase;
        private getLucideSvg;
        private getSvgAttributes;
        private escapeSvgAttribute;
        protected getColorForAvatar(name: string): string;
    }
}
declare module "components/icon/index" {
    import ZnIcon from "components/icon/icon.component";
    export * from "components/icon/icon.component";
    export default ZnIcon;
    global {
        interface HTMLElementTagNameMap {
            'zn-icon': ZnIcon;
        }
    }
}
declare module "components/tooltip/tooltip.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import type Popup from "components/popup/index";
    /**
     * @summary The Tooltip component is used to display additional information when a user hovers over or clicks
     * on an element.
     *
     * @documentation https://zinc.style/components/tooltip
     * @status experimental
     * @since 1.0
     *
     * @event zn-show - Emitted when the tooltip is shown.
     * @event zn-after-show - Emitted after the tooltip is shown.
     * @event zn-hide - Emitted when the tooltip is hidden.
     * @event zn-after-hide - Emitted after the tooltip is hidden.
     *
     * @slot - The content of the tooltip
     * @slot anchor - The anchor the tooltip is attached to.
     */
    export default class ZnTooltip extends ZincElement {
        static styles: CSSResultGroup;
        private hoverTimeout;
        private closeWatcher;
        defaultSlot: HTMLSlotElement;
        body: HTMLElement;
        popup: Popup;
        content: string;
        placement: 'top' | 'top-start' | 'top-end' | 'right' | 'right-start' | 'right-end' | 'bottom' | 'bottom-start' | 'bottom-end' | 'left' | 'left-start' | 'left-end';
        disabled: boolean;
        distance: number;
        open: boolean;
        skidding: number;
        trigger: string;
        hoist: boolean;
        constructor();
        disconnectedCallback(): void;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        /** Positions the popup, pushed out by however far a larger arrow reaches past the default one. */
        private reposition;
        private hasTrigger;
        private handleBlur;
        private handleClick;
        private handleFocus;
        private handleDocumentKeyDown;
        private handleMouseOver;
        private handleMouseOut;
        handleOpenChange(): void;
        handleOptionsChange(): Promise<void>;
        handleDisabledChange(): void;
        show(): Promise<void>;
        hide(): void;
        private handlePopupClick;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/tooltip/index" {
    import ZnTooltip from "components/tooltip/tooltip.component";
    export * from "components/tooltip/tooltip.component";
    export default ZnTooltip;
    global {
        interface HTMLElementTagNameMap {
            'zn-tooltip': ZnTooltip;
        }
    }
}
declare module "components/menu-item/menu-item.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnIcon from "components/icon/index";
    import ZnPopup from "components/popup/index";
    import ZnTooltip from "components/tooltip/index";
    /**
     * @summary Menu items are the rows of a menu, as plain actions, checkboxes, radios or links.
     * @documentation https://zinc.style/components/menu-item
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     *
     * @csspart base - The component's base wrapper.
     * @csspart shortcut - The key cap showing the item's `shortcut`.
     * @csspart count - The pill showing the item's `count`.
     */
    export default class ZnMenuItem extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
            'zn-popup': typeof ZnPopup;
            'zn-tooltip': typeof ZnTooltip;
        };
        private cachedTextLabel;
        defaultSlot: HTMLSlotElement;
        menuItem: HTMLElement;
        /**
         * The type of menu item to render. To use `checked`, this value must be `checkbox`, or `radio` for one choice of
         * several, where choosing it unchecks the menu's other radio items.
         */
        type: 'normal' | 'checkbox' | 'radio';
        /** The item's visual style. A standalone item defaults to navigation styling;
         * a parent zn-menu sets this to `dropdown` or `shell` automatically. `navigation` is an app sidebar's row, which
         * a zn-menu-group sets on its rows; it collapses with the shell's sidebar (see setNavigationCollapsed). */
        variant: 'default' | 'dropdown' | 'shell' | 'navigation';
        /** Draws a `navigation` item as an icon tile with its label in a tooltip, following the shell's sidebar. */
        collapsed: boolean;
        private stopFollowingNavigation?;
        /** Draws the item in a checked state. */
        checked: boolean;
        checkedPosition: 'left' | 'right';
        /** A unique value to store in the menu item. This can be used as a way to identify menu items when selected. */
        value: string;
        /** Draws the menu item in a loading state. */
        loading: boolean;
        /** Draws the menu item in a disabled state, preventing selection. */
        disabled: boolean;
        color: string;
        href: string;
        dataPath: string;
        target: '_self' | '_blank' | '_parent' | '_top' | string;
        dataTarget: 'modal' | 'slide' | string;
        rel: string;
        gaid: string;
        confirm: boolean;
        /** Leaves a containing dropdown open when this item is selected, whatever the dropdown's own setting. */
        keepOpen: boolean;
        /** Removes all padding from the menu item. */
        flush: boolean;
        /** Removes horizontal (left/right) padding only. Ignored if flush is set. */
        flushX: boolean;
        /** Removes vertical (top/bottom) padding only. Ignored if flush is set. */
        flushY: boolean;
        /** Removes the border from the menu item. */
        noBorder: boolean;
        /** Marks the menu item as currently active/selected. */
        active: boolean;
        /** A keyboard shortcut shown as a key cap at the end of the item, such as `E` or `⌘K`. */
        shortcut: string;
        /** A count shown as a pill at the end of the item, as a navbar tab shows one; a count of 0 is drawn muted. */
        count: string;
        /** The id of a `<form>` in the same document or shadow root to submit when the item is chosen. */
        form: string;
        private readonly localize;
        private readonly hasSlotController;
        private submenuController;
        connectedCallback(): void;
        disconnectedCallback(): void;
        handleVariantChange(): void;
        private handleDefaultSlotChange;
        private handleHostClick;
        private handleMouseOver;
        handleCheckedChange(): void;
        handleDisabledChange(): void;
        handleTypeChange(): void;
        /** Returns a text label based on the contents of the menu item's default slot. */
        getTextLabel(): string;
        isSubmenu(): boolean;
        private _isLink;
        private _railTooltip;
        render(): import("lit-html").TemplateResult;
        private _renderItem;
    }
}
declare module "components/menu-item/index" {
    import ZnMenuItem from "components/menu-item/menu-item.component";
    export * from "components/menu-item/menu-item.component";
    export default ZnMenuItem;
    global {
        interface HTMLElementTagNameMap {
            'zn-menu-item': ZnMenuItem;
        }
    }
}
declare module "events/zn-select" {
    import type ZnMenuItem from "components/menu-item/index";
    export type ZnSelectEvent = CustomEvent<{
        item: ZnMenuItem | HTMLElement;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-select': ZnSelectEvent;
        }
    }
}
declare module "internal/cosmic-border" {
    /** Registers `--rotate` so the cosmic border's gradient can animate; `@property` rules inside a shadow root are ignored. */
    export function registerCosmicBorder(): void;
}
declare module "internal/offset" {
    /**
     * Returns an element's offset relative to its parent. Similar to element.offsetTop and element.offsetLeft, except the
     * parent doesn't have to be positioned relative or absolute.
     *
     * NOTE: This was created to work around what appears to be a bug in Chrome where a slotted element's offsetParent seems
     * to ignore elements inside the surrounding shadow DOM: https://bugs.chromium.org/p/chromium/issues/detail?id=920069
     */
    export function getOffset(element: HTMLElement, parent: HTMLElement): {
        top: number;
        left: number;
    };
}
declare module "internal/scroll" {
    /**
     * Prevents body scrolling. Keeps track of which elements requested a lock so multiple levels of locking are possible
     * without premature unlocking.
     */
    export function lockBodyScrolling(lockingEl: HTMLElement): void;
    /**
     * Unlocks body scrolling. Scrolling will only be unlocked once all elements that requested a lock call this method.
     */
    export function unlockBodyScrolling(lockingEl: HTMLElement): void;
    /** Scrolls an element into view of its container. If the element is already in view, nothing will happen. */
    export function scrollIntoView(element: HTMLElement, container: HTMLElement, direction?: 'horizontal' | 'vertical' | 'both', behavior?: 'smooth' | 'auto'): void;
    /**
     * Every ancestor of `element`, itself included, that is scrolled away from the top. Shadow
     * boundaries are crossed, so a host's own scroller and the app's outer one are both found.
     */
    export function getScrolledAncestors(element: Element | null | undefined): Element[];
    /**
     * Shows a newly selected tab from its start. Scrollers inside `host` return to their top; scrollers around it only
     * scroll back far enough to show the top of `host`, leaving the reader's place alone while the tabs are in view.
     */
    export function revealTop(containers: Iterable<Element>, host: HTMLElement): void;
    /** Scrolls each scroller around `element`, innermost first, just far enough to show its bottom edge. */
    export function revealBottom(element: Element): void;
}
declare module "components/dialog/dialog.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    /**
     * @summary A modal that appears above the page for a decision that blocks the flow.
     * @documentation https://zinc.style/components/dialog
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-button
     *
     * @event zn-show - Emitted when the dialog opens.
     * @event zn-close - Emitted when the dialog is closed.
     * @event {{ source: 'close-button' | 'keyboard' | 'overlay' }} zn-request-close - Emitted when the user attempts to
     * close the dialog by clicking the close button, clicking the overlay, or pressing escape. Calling
     * `event.preventDefault()` will keep the dialog open. Avoid using this unless closing the dialog will result in
     * destructive behavior such as data loss.
     *
     * @slot - The default slot.
     * @slot label - The dialog's label. Alternatively you can use the `label` attribute.
     * @slot header-icon - Optional icon to add to the left of the dialog's label (title). A color will be applied
     * to the icon depending on the dialog variant.
     * @slot announcement-intro - Optional intro text to display below the icon, when using the variant `announcement`.
     * @slot header-actions - Optional actions to add to the header. Works best with `<zn-button>` elements.
     * @slot footer - The dialog's footer. This is typically used for buttons representing various options.
     * @slot footer-text - Optional text to include below the footer buttons, when using the variant `announcement`.
     *
     * @csspart base - The component's base wrapper.
     * @csspart header - The dialog's header. This element wraps the title and header actions.
     * @csspart header-actions - Optional actions to add to the header. Works best with `<zn-button>` elements.
     * @csspart title - The dialog's title.
     * @csspart close-button - The dialog's close button.
     * @csspart close-button__base - The close button's exported `base` part.
     * @csspart body - The dialog's body.
     * @csspart footer - The dialog's footer.
     *
     * @cssproperty --width - The preferred width of a `size="custom"` dialog. The dialog shrinks to fit smaller screens.
     * @cssproperty --header-spacing - The amount of padding to use for the header.
     * @cssproperty --body-spacing - The amount of padding to use for the body.
     * @cssproperty --footer-spacing - The amount of padding to use for the footer.
     * @cssproperty --zn-dialog-width-small - Theme token: the width of `size="small"`.
     * @cssproperty --zn-dialog-width-medium - Theme token: the width of `size="medium"`.
     * @cssproperty --zn-dialog-width-large - Theme token: the width of `size="large"`.
     * @cssproperty --zn-dialog-border-radius - Theme token: the dialog's corner radius.
     * @cssproperty --zn-dialog-backdrop - Theme token: the backdrop behind the dialog.
     * @cssproperty --zn-dialog-body-color - Theme token: the body text colour.
     * @cssproperty --zn-dialog-icon-background - Theme token: the fill behind a default or warning header icon.
     * @cssproperty --zn-dialog-close-color - Theme token: the close button's icon colour.
     * @cssproperty --zn-dialog-close-icon-size - Theme token: the close button's icon size, read when the dialog opens.
     */
    export default class ZnDialog extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-button': typeof ZnButton;
        };
        private readonly hasSlotController;
        private closeWatcher;
        dialog: HTMLDialogElement;
        closer: HTMLButtonElement;
        /** The dialog's theme variant. */
        variant: 'default' | 'warning' | 'announcement';
        /** The dialog's size. */
        size: 'small' | 'medium' | 'large' | 'custom';
        /**
         * Indicated whether of not the dialog is open. You can toggle this attribute to show and hide the dialog, or you can
         * use the `show()` and `hide()` methods and this attribute will reflect the dialog's state.
         */
        open: boolean;
        /**
         * The dialog's label as displayed in the header. You should always include a relevant label even when using
         * `no-header`, as it is required for proper accessibility. If you need to display HTML, use the `label` slot instead.
         */
        label: string;
        cosmic: boolean;
        /**
         * Disables the header. This will also remove the default close button, so please ensure you provide an easy,
         * accessible way to close the dialog.
         */
        noHeader: boolean;
        /**
         * The dialog's trigger element. This is used to open the dialog when clicked. If you do not provide a trigger, you
         * will need to manually open the dialog using the `show()` method.
         */
        trigger: string;
        /** Read from `--zn-dialog-close-icon-size` on open, as zn-icon takes its size as an attribute. */
        private closeIconSize;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private requestClose;
        private handleCancel;
        private handleNativeClose;
        private addOpenListeners;
        private removeOpenListeners;
        /** Shows the dialog. */
        show(): void;
        /** Hides the dialog. */
        hide(): void;
        private closeClickHandler;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/dialog/index" {
    import ZnDialog from "components/dialog/dialog.component";
    export * from "components/dialog/dialog.component";
    export default ZnDialog;
    global {
        interface HTMLElementTagNameMap {
            'zn-dialog': ZnDialog;
        }
    }
}
declare module "components/confirm/confirm.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnDialog from "components/dialog/index";
    /**
     * @summary Confirms ask users to confirm before a critical action runs.
     * @documentation https://zinc.style/components/confirm-modal
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     */
    export default class ZnConfirm extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-dialog': typeof ZnDialog;
        };
        private readonly hasSlotController;
        /** The dialog's theme variant. */
        variant: 'default' | 'warning' | 'announcement';
        /** The dialog's size. */
        size: 'small' | 'medium' | 'large';
        /** The dialogs type, which will determine the icon and color. */
        type: 'warning' | 'error' | 'success' | 'info';
        /**
         * Indicated whether of not the dialog is open. You can toggle this attribute to show and hide the dialog, or you can
         * use the `show()` and `hide()` methods and this attribute will reflect the dialog's state.
         */
        open: boolean;
        caption: string;
        action: string;
        content: string;
        confirmText: string;
        cancelText: string;
        closeText: string;
        hideIcon: boolean;
        /**
         * Show a loading state when the dialog is submitted.
         */
        showLoading: boolean;
        /**
         * The dialog's trigger element. This is used to open the dialog when clicked. If you do not provide a trigger, you
         * will need to manually open the dialog using the `show()` method.
         */
        trigger: string;
        /** The Dialogs announcement text. */
        announcement: string;
        /** The Dialogs footer text. */
        footerText: string;
        dialog: ZnDialog;
        /** Internal loading state used when showLoading is enabled */
        private loading;
        private failed;
        private failure;
        private submitted;
        private generatedForm;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        connectedCallback(): void;
        updateTriggers(): void;
        show: (event?: Event | undefined) => Promise<void>;
        hide(): void;
        disconnectedCallback(): void;
        private reset;
        private stopWatching;
        /**
         * The console dispatches the pagelet lifecycle on the form it submitted. Without it the loading
         * state only ends when a response happens to reload the page, so every failure hangs the dialog.
         */
        private settle;
        private responseFailed;
        private alertTitle;
        render(): import("lit-html").TemplateResult<1>;
        submitDialog(): void;
    }
}
declare module "components/confirm/index" {
    import ZnConfirm from "components/confirm/confirm.component";
    export * from "components/confirm/confirm.component";
    export default ZnConfirm;
    global {
        interface HTMLElementTagNameMap {
            'zn-confirm-modal': ZnConfirm;
        }
    }
}
declare module "components/menu-label/menu-label.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary A heading for a group of items in a `zn-menu`, or a section of an app sidebar. It is skipped by the menu's keyboard
     * navigation.
     * @documentation https://zinc.style/components/menu
     * @status experimental
     * @since 1.0
     *
     * @slot - The label text.
     * @slot actions - Controls at the end of the heading, such as a settings dropdown's trigger. They stay faint until the
     * heading is hovered or focused, or a dropdown among them is open.
     *
     * @csspart base - The component's base wrapper.
     * @csspart label - The label text.
     *
     * @cssproperty --zn-menu-label-padding - Space around the label.
     * @cssproperty --zn-menu-label-color - The label's text colour.
     */
    export default class ZnMenuLabel extends ZincElement {
        static styles: CSSResultGroup;
        /** The heading's look: a menu's, or an app sidebar's section heading. */
        variant: 'default' | 'navigation';
        /** Draws a `navigation` heading as a dot, following the shell's sidebar (see setNavigationCollapsed). */
        collapsed: boolean;
        private readonly hasSlotController;
        private stopFollowingNavigation?;
        connectedCallback(): void;
        disconnectedCallback(): void;
        handleVariantChange(): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/menu-label/index" {
    import ZnMenuLabel from "components/menu-label/menu-label.component";
    export * from "components/menu-label/menu-label.component";
    export default ZnMenuLabel;
    global {
        interface HTMLElementTagNameMap {
            'zn-menu-label': ZnMenuLabel;
        }
    }
}
declare module "components/menu/menu.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnConfirm from "components/confirm/index";
    import ZnDropdown from "components/dropdown/index";
    import ZnIcon from "components/icon/index";
    import ZnMenuItem from "components/menu-item/index";
    import ZnMenuLabel from "components/menu-label/index";
    import ZnTooltip from "components/tooltip/index";
    /**
     * @summary Menus give users a list of options to choose from.
     * @documentation https://zinc.style/components/menu
     * @status experimental
     * @since 1.0
     *
     *
     *
     * @slot - The default slot.
     *
     * @csspart base - The component's base wrapper.
     *
     * @cssproperty --zn-menu-max-height - Caps the menu's height and makes it scroll internally.
     *  Unset (`none`) by default, so the menu grows to fit its items unless a consumer sets this.
     * @cssproperty --zn-menu-min-width - Overrides the menu's resting width. Defaults to
     *  `--zn-size-spanel`, or 245px for `variant="shell"`.
     * @cssproperty --zn-menu-input-group-padding - Padding around a slotted `zn-input-group`; set its inline
     *  value to match `--zn-menu-item-padding`.
     */
    export default class ZnMenu extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-confirm': typeof ZnConfirm;
            'zn-dropdown': typeof ZnDropdown;
            'zn-icon': typeof ZnIcon;
            'zn-menu-item': typeof ZnMenuItem;
            'zn-menu-label': typeof ZnMenuLabel;
            'zn-tooltip': typeof ZnTooltip;
        };
        defaultSlot: HTMLSlotElement;
        actions: never[];
        /** The menu's visual style. `shell` renders the app-shell header dropdown
         * look: a padded panel with floating rounded items. Propagated to the
         * menu's items. */
        variant: 'default' | 'shell';
        connectedCallback(): void;
        /** @internal Gets all slotted menu items, ignoring dividers, headers, and other elements. */
        getAllItems(): ZnMenuItem[];
        /**
         * @internal Gets the current menu item, which is the menu item that has `tabindex="0"` within the roving tab index.
         * The menu item may or may not have focus, but for keyboard interaction purposes it's considered the "active" item.
         */
        getCurrentItem(): ZnMenuItem | undefined;
        /**
         * @internal Sets the current menu item to the specified element. This sets `tabindex="0"` on the target element and
         * `tabindex="-1"` to all other items. This method must be called prior to setting focus on a menu item.
         */
        setCurrentItem(item: ZnMenuItem): void;
        render(): import("lit-html").TemplateResult<1>;
        private handleClick;
        private handleKeyDown;
        private handleMouseDown;
        private handleSlotChange;
        protected updated(changedProperties: Map<string, unknown>): void;
        /**
         * @internal The variant applied to slotted items. A `default` menu still gives
         * its items the `dropdown` look (muted hover, no separators) — distinct from a
         * bare standalone menu item, which keeps the navigation styling.
         */
        get itemVariant(): 'dropdown' | 'shell';
        /** Keeps slotted menu items in sync with the menu's variant. */
        private propagateVariant;
        private isMenuItem;
    }
}
declare module "components/menu/index" {
    import ZnMenu from "components/menu/menu.component";
    export * from "components/menu/menu.component";
    export default ZnMenu;
    global {
        interface HTMLElementTagNameMap {
            'zn-menu': ZnMenu;
        }
    }
}
declare module "components/dropdown/dropdown.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import type { ZnSelectEvent } from "events/zn-select";
    import type ZnPopup from "components/popup/index";
    /**
     * @summary Dropdowns show a popup containing a menu or other content when their trigger is activated.
     * @documentation https://zinc.style/components/dropdown
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     *
     * @csspart base - The component's base wrapper.
     * @csspart surface - The wrapper around the slotted content; drawn as a panel with `panel`.
     *
     * @cssproperty --zn-dropdown-panel-width - The width of a `panel` dropdown's surface. Defaults to 17rem.
     * @cssproperty --zn-dropdown-panel-inset - The inline inset of a `panel` dropdown's section labels and segmented controls, to line up with its rows. Defaults to 10px.
     * @cssproperty --zn-dropdown-panel-radius - The corner radius of a `panel` dropdown's surface. Defaults to 12px.
     * @cssproperty --zn-dropdown-panel-shadow - The shadow of a `panel` dropdown's surface.
     */
    export default class ZnDropdown extends ZincElement {
        static styles: CSSResultGroup;
        popup: ZnPopup;
        trigger: HTMLSlotElement;
        panel: HTMLSlotElement;
        private closeWatcher;
        /** Indicates whether the dropdown is open */
        open: boolean;
        /** The placement of the dropdown. Note the actual placement may vary based on the available space */
        placement: 'top' | 'top-start' | 'top-end' | 'right' | 'right-start' | 'right-end' | 'bottom' | 'bottom-start' | 'bottom-end' | 'left' | 'left-start' | 'left-end';
        /**
         * Draws a surface (background, border, shadow and padding) around the slotted content, for a dropdown that holds
         * settings or other controls rather than a `zn-menu`, which brings its own.
         */
        panelSurface: boolean;
        /** Disable the dropdown */
        disabled: boolean;
        /** By default, the dropdown will close when an item is selected. Set this to true to keep the dropdown open */
        stayOpenOnSelect: boolean;
        /** The dropdown will close when the user interacts outside the element**/
        containingElement?: HTMLElement;
        /** The distance in pixels from which to offset the panel away from the trigger */
        distance: number;
        /** The distance in pixels from which to offset the panel away from the trigger */
        skidding: number;
        /** The minimum gap in pixels kept between the panel and the viewport edge when the panel is shifted to fit */
        shiftPadding: number;
        /** Enable this option if the parent is overflow hidden and the dropdown is not visible */
        hoist: boolean;
        /** Syncs the popup width or height with the trigger element */
        sync: 'width' | 'height' | 'both' | undefined;
        uri: string;
        fetchedContent: string;
        connectedCallback(): void;
        focusOnTrigger(): void;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        disconnectedCallback(): void;
        private getMenu;
        private addOpenListeners;
        private removeOpenListeners;
        /** Events */
        handlePanelSelect: (event: ZnSelectEvent) => void;
        private preloadContent;
        private handlePreload;
        handleTriggerClick(): Promise<void>;
        handleKeyDown: (event: KeyboardEvent) => void;
        private handleTriggerKeyDown;
        private handleTriggerKeyUp;
        private handleTriggerSlotChange;
        private handleDocumentMouseDown;
        handleDocumentKeyDown: (event: KeyboardEvent) => void;
        /** Opens the dropdown */
        show(): Promise<void>;
        /** Closes the dropdown */
        hide(): Promise<void>;
        /** Instructs the dropdown to reposition itself */
        reposition(): void;
        /** Aria related method */
        private updateAccessibleTrigger;
        handleOpenChange(): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/dropdown/index" {
    import ZnDropdown from "components/dropdown/dropdown.component";
    export * from "components/dropdown/dropdown.component";
    export default ZnDropdown;
    global {
        interface HTMLElementTagNameMap {
            'zn-dropdown': ZnDropdown;
        }
    }
}
declare module "components/button/button.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnDropdown from "components/dropdown/index";
    import ZnIcon from "components/icon/index";
    import ZnTooltip from "components/tooltip/index";
    import type { IconColor, IconLibrary } from "components/icon/index";
    import type { ZincFormControl } from "internal/zinc-element";
    const ICON_BUTTON_SIZES: readonly ["small", "x-small", "round"];
    type IconButtonSize = typeof ICON_BUTTON_SIZES[number];
    export default class ZnButton extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-dropdown': typeof ZnDropdown;
            'zn-tooltip': typeof ZnTooltip;
            'zn-icon': typeof ZnIcon;
        };
        private readonly formControlController;
        private readonly hasSlotController;
        private _autoClickTimeout;
        private _loadingState;
        private _longPressTimeout;
        private _longPressOrigin;
        /** The pointer that opened the menu is still down, so releasing it over an item selects that item. */
        private _menuPointerHeld;
        /** Swallows the click that ends a long press, so the button's own action does not run. */
        private _suppressClick;
        private _menuHadFocus;
        private menuOpen;
        button: HTMLButtonElement;
        menuDropdown: ZnDropdown;
        countdownContainer: HTMLElement[];
        /** `ai` is reserved for actions that invoke or act on AI-generated content. */
        color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' | 'ai' | 'transparent' | 'star' | (string & Record<never, never>);
        size: 'small' | 'medium' | 'large';
        hoverColor: string;
        text: boolean;
        outline: boolean;
        /** Keeps the filled look where a container forces `text`, such as a page header's action menu. */
        solid: boolean;
        disabled: boolean;
        grow: boolean;
        square: boolean;
        /** Renders the button as an icon button (40x36). Pass `small` for the
         * 36x36 variant, `x-small` for a 26x26 one for inline actions such as a section heading's, or `round` for a 36x36
         * circle: `icon-button`, `icon-button="small"`, `icon-button="x-small"` or `icon-button="round"`. */
        iconButton: boolean | IconButtonSize;
        /** With `icon-button`, removes the white background and border while
         * keeping the button's size. */
        plain: boolean;
        /** Disables the hover background, for contexts where the tint doesn't fit. */
        noHover: boolean;
        /** Renders the button as a pill: fully rounded, sentence case and regular
         * weight. For label-like triggers such as filter chips. */
        pill: boolean;
        panelBackground: boolean;
        /** How long, in milliseconds, the button must be held to open the `menu` slot. */
        longPressDelay: number;
        /** Where the `menu` slot opens relative to the button. */
        menuPlacement: 'top' | 'top-start' | 'top-end' | 'right' | 'right-start' | 'right-end' | 'bottom' | 'bottom-start' | 'bottom-end' | 'left' | 'left-start' | 'left-end';
        dropdownCloser: boolean;
        notification: number;
        mutedNotifications: boolean;
        verticalAlign: 'start' | 'center' | 'end';
        content: string;
        icon: string;
        gaid: string;
        iconPosition: 'left' | 'right';
        iconSize: string;
        iconColor: IconColor;
        iconFill: IconColor;
        iconLibrary: IconLibrary;
        type: 'button' | 'submit' | 'reset';
        name: string;
        value: string;
        form: string;
        formAction: string;
        formEnctype: 'application/x-www-form-urlencoded' | 'multipart/form-data' | 'text/plain';
        formMethod: 'post' | 'get';
        formNoValidate: boolean;
        formTarget: '_self' | '_blank' | '_parent' | '_top' | string;
        href: string;
        target: '_self' | '_blank' | '_parent' | '_top' | string;
        dataTarget: 'modal' | 'slide' | string;
        rel: string;
        tooltip: string;
        tooltipPlacement: 'top' | 'right' | 'bottom' | 'left';
        /** Accessible name for the button. Icon-only buttons fall back to `tooltip`. */
        label: string;
        /** Toggle state, forwarded to the inner button's `aria-pressed`. */
        pressed: 'true' | 'false' | 'mixed';
        /** Popup state, forwarded to the inner button's `aria-expanded`. */
        expanded: 'true' | 'false';
        /** Popup type, forwarded to the inner button's `aria-haspopup`. */
        hasPopup: string;
        autoClick: boolean;
        autoClickDelay: number;
        loadingText: string;
        loadingTextPosition: 'left' | 'right' | 'center' | string;
        loading: boolean;
        /** Shows a spinner and ignores clicks, e.g. while a request is in flight. */
        processing: boolean;
        /** Replaces the label while processing. */
        processingText: string;
        /** Shows the processing state while a pagelet request this button started is in flight, e.g. a refresh link. */
        processingOnRequest: boolean;
        get validity(): ValidityState;
        get validationMessage(): string;
        firstUpdated(): void;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private handleRequestStart;
        private handleRequestEnd;
        handleAutoClickChange(_old: boolean, value: boolean): Promise<void>;
        protected updated(changedProps: Map<string, any>): void;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(message: string): void;
        click(): void;
        handleClick: () => void;
        private _hasMenu;
        private getMenu;
        /** Opens the advanced options in the `menu` slot. */
        showMenu(): Promise<void>;
        /** Closes the advanced options in the `menu` slot. */
        hideMenu(): Promise<void>;
        private handleHostClickCapture;
        private handleHostClick;
        private handleMenuPointerDown;
        private handleMenuPointerMove;
        private handleMenuPointerUp;
        private handleMenuPointerCancel;
        private cancelLongPress;
        private handleMenuContextMenu;
        private handleMenuKeyDown;
        private handleMenuShow;
        private handleMenuHide;
        /** Sets focus on the button. */
        focus(options?: FocusOptions): void;
        /** Removes focus from the button. */
        blur(): void;
        private handleMenuAfterHide;
        private _renderMenu;
        private _isLink;
        private _isButton;
        private getIconButtonColor;
        setupAutoClick(): void;
        updateCountdownText(): void;
        teardownAutoClick(): void;
        protected render(): unknown;
        private _getLoadingContainer;
    }
}
declare module "components/button/index" {
    import ZnButton from "components/button/button.component";
    export * from "components/button/button.component";
    export default ZnButton;
    global {
        interface HTMLElementTagNameMap {
            'zn-button': ZnButton;
        }
    }
}
declare module "components/absolute-container/absolute-container.component" {
    import ZincElement from "internal/zinc-element";
    import type { PropertyValues } from 'lit';
    /**
     * @summary The absolute container will take the total inner height of the content (positioned absolute), and set that
     * as it's min height, Creating enough space to show the content.
     *
     * @documentation https://zinc.style/components/absolute-container
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot
     *
     */
    export default class ZnAbsoluteContainer extends ZincElement {
        private _resizeFrame;
        constructor();
        protected firstUpdated(_changedProperties: PropertyValues): void;
        disconnectedCallback(): void;
        resize(): void;
        createRenderRoot(): this;
    }
}
declare module "components/absolute-container/index" {
    import ZnAbsoluteContainer from "components/absolute-container/absolute-container.component";
    export * from "components/absolute-container/absolute-container.component";
    export default ZnAbsoluteContainer;
    global {
        interface HTMLElementTagNameMap {
            'zn-absolute-container': ZnAbsoluteContainer;
        }
    }
}
declare module "events/zn-input" {
    export type ZnInputEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-input': ZnInputEvent;
        }
    }
}
declare module "internal/animate" {
    export const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
    export const EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";
    export const EASE_DRAWER = "cubic-bezier(0.32, 0.72, 0, 1)";
    /**
     * Animates an element using keyframes. Returns a promise that resolves after the animation completes or gets canceled.
     */
    export function animateTo(el: Element, keyframes: Keyframe[], options?: KeyframeAnimationOptions): Promise<unknown>;
    /** Fades a list item out, then closes the space it held. It stays collapsed until the caller removes it. */
    export function collapseOut(el: HTMLElement): Promise<unknown>;
    /** Parses a CSS duration and returns the number of milliseconds. */
    export function parseDuration(delay: number | string): number;
    /** Tells if the user has enabled the "reduced motion" setting in their browser or OS. */
    export function prefersReducedMotion(): boolean;
    /**
     * Stops all active animations on the target element. Returns a promise that resolves after all animations are canceled.
     */
    export function stopAnimations(el: HTMLElement): Promise<unknown[]>;
    /**
     * We can't animate `height: auto`, but we can calculate the height and shim keyframes by replacing it with the
     * element's scrollHeight before the animation.
     */
    export function shimKeyframesHeightAuto(keyframes: Keyframe[], calculatedHeight: number): {
        height: string | number | null | undefined;
        composite?: CompositeOperationOrAuto;
        easing?: string;
        offset?: number | null;
    }[];
}
declare module "internal/default-value" {
    import type { ReactiveElement } from 'lit';
    export const defaultValue: (propertyName?: string) => (proto: ReactiveElement, key: string) => void;
}
declare module "components/toggle/toggle.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement, { type ZincFormControl } from "internal/zinc-element";
    /**
     * @summary Toggles allow the user to switch an option on or off.
     * @documentation https://zinc.style/components/toggle
     * @status stable
     * @since 1.0
     *
     * @dependency zn-tooltip
     *
     * @cssproperty --zn-toggle-menu-inset - The inline inset of a `menu` toggle's label and switch. Defaults to 10px.
     * @event zn-input - Emitted when the toggle receives input.
     * @event zn-change - Emitted when the toggle is switched on or off.
     *
     * @slot - The toggle's label.
     * @slot description - A description of the toggle's label. Alternatively, you can use the `description` attribute.
     * @slot help-text - Text that describes how to use the toggle. Alternatively, you can use the `help-text` attribute.
     *
     * @csspart base - The component's base wrapper containing the toggle switch.
     * @csspart control - The toggle switch control (the circular button that slides).
     * @csspart label - The toggle's label.
     * @csspart description - The container that wraps the toggle's description.
     *
     * @cssproperty --zn-toggle-margin - The margin around the toggle switch. Defaults to `8px 0`.
     */
    export default class ZnToggle extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        private readonly hasSlotController;
        private readonly formControlController;
        input: HTMLInputElement;
        knob: HTMLElement;
        hasFocus: boolean;
        title: string;
        name: string;
        value: string;
        /** The value submitted when the toggle is unchecked, so the toggle always submits a value. */
        fallbackValue: string;
        size: 'small' | 'medium' | 'large';
        disabled: boolean;
        checked: boolean;
        defaultChecked: boolean;
        form: string;
        required: boolean;
        helpText: string;
        triggerSubmit: boolean;
        onText: string;
        offText: string;
        label: string;
        /** The label shown while checked, in place of `label`. */
        onLabel: string;
        /** The label shown while unchecked, in place of `label`. */
        offLabel: string;
        /** The toggle's description, displayed under the label. If you need to display HTML, use the `description` slot instead. */
        description: string;
        labelPosition: 'top' | 'left' | 'right';
        inline: boolean;
        /**
         * Draws the toggle as a menu row, such as in a `panel` dropdown: the label leads, a small switch sits at the end, the
         * row fills on hover, and the whole row toggles.
         */
        menu: boolean;
        get validity(): ValidityState;
        get validationMessage(): string;
        firstUpdated(_changedProperties: PropertyValues): void;
        updated(changedProperties: PropertyValues<this>): void;
        private handleBlur;
        private handleInvalid;
        private handleInput;
        private handleClick;
        private handleFocus;
        private handleKeyDown;
        click(): void;
        focus(options?: FocusOptions): void;
        blur(): void;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(message: string): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/toggle/index" {
    import ZnToggle from "components/toggle/toggle.component";
    export * from "components/toggle/toggle.component";
    export default ZnToggle;
    global {
        interface HTMLElementTagNameMap {
            'zn-toggle': ZnToggle;
        }
    }
}
declare module "components/collapsible/collapsible.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import { Store } from "internal/storage";
    import ZincElement from "internal/zinc-element";
    import type { ZnInputEvent } from "events/zn-input";
    /**
     * @summary Toggles between showing and hiding content when clicked
     * @documentation https://zinc.style/components/collapsible
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon - The icon element
     *
     * @slot header - Clicking will toggle the show state of the data
     *
     * @csspart header - The header row (toggle).
     * @csspart caption - The caption text.
     * @csspart content - The expandable content wrapper.
     */
    export default class ZnCollapsible extends ZincElement {
        static styles: CSSResultGroup;
        caption: string;
        description: string;
        label: string;
        showNumber: boolean;
        countElement: string;
        expanded: boolean;
        defaultState: 'open' | 'closed';
        localStorage: boolean;
        storeKey: string;
        storeTtl: number;
        flush: boolean;
        numberOfItems: number;
        private animating;
        private animatingTimer?;
        protected _store: Store;
        private readonly hasSlotController;
        private readonly observer;
        private showArrow;
        connectedCallback(): Promise<void>;
        disconnectedCallback(): void;
        handleCaptionToggle: (e: ZnInputEvent) => void;
        protected updated(changedProperties: PropertyValues): void;
        private startAnimating;
        private stopAnimating;
        private handleTransitionEnd;
        handleCollapse: (e: MouseEvent) => void;
        handleHeaderKeyDown: (e: KeyboardEvent) => void;
        recalculateNumberOfItems: () => void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/collapsible/index" {
    import ZnCollapsible from "components/collapsible/collapsible.component";
    export * from "components/collapsible/collapsible.component";
    export default ZnCollapsible;
    global {
        interface HTMLElementTagNameMap {
            'zn-accordion': ZnCollapsible;
        }
    }
}
declare module "components/alert/alert.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Alerts display important messages inline or as toast notifications.
     * @documentation https://zinc.style/components/alert
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     */
    export default class ZnAlert extends ZincElement {
        static styles: CSSResultGroup;
        icon: string;
        /** The status icon's size in pixels. */
        iconSize: number;
        caption: string;
        collapse: boolean;
        appearance: 'transparent' | 'solid';
        /** `ai` marks AI-generated content only. */
        level: 'primary' | 'error' | 'info' | 'success' | 'warning' | 'note' | 'cosmic' | 'ai';
        center: boolean;
        size: 'small' | 'medium' | 'large';
        connectedCallback(): void;
        render(): import("lit-html").TemplateResult<1>;
        hideAlert(): void;
    }
}
declare module "components/alert/index" {
    import ZnAlert from "components/alert/alert.component";
    export * from "components/alert/alert.component";
    export default ZnAlert;
    global {
        interface HTMLElementTagNameMap {
            'zn-alert': ZnAlert;
        }
    }
}
declare module "components/button-group/button-group.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Button groups arrange related buttons as one unit.
     * @documentation https://zinc.style/components/button-group
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     *
     * @csspart base - The component's base wrapper.
     *
     * @cssproperty --grow - Use flex-grow to fill available space.
     * @cssproperty --start - Justify content at the start of the flex space.
     */
    export default class ZnButtonGroup extends ZincElement {
        static styles: CSSResultGroup;
        direction: 'horizontal' | 'vertical';
        grow: boolean;
        wrap: boolean;
        start: boolean;
        gap: boolean;
        /** Gives every button in the group the icon-button look: panel background,
         * border, text-colored ink and a tab-tint hover. */
        panelBackground: boolean;
        defaultSlot: HTMLSlotElement;
        protected updated(changed: PropertyValues<this>): void;
        private handleSlotChange;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/button-group/index" {
    import ZnButtonGroup from "components/button-group/button-group.component";
    export * from "components/button-group/button-group.component";
    export default ZnButtonGroup;
    global {
        interface HTMLElementTagNameMap {
            'zn-button-group': ZnButtonGroup;
        }
    }
}
declare module "utilities/sanitize-html" {
    /**
     * Sanitizes untrusted HTML down to formatting tags, keeping only a link's href when it is http(s) or mailto.
     * Tags in `keep` are allowed as they are, so a block such as `pre` isn't turned into a paragraph.
     * With `colors`, a `style` attribute survives holding only its text and background colour.
     */
    export function sanitizeHtml(source: string, keep?: string[], colors?: boolean): string;
}
declare module "components/chat-message/clean-message" {
    /**
     * Sanitizes an untrusted chat message, turning newlines into breaks and bare URLs into links first so the
     * links are vetted too.
     */
    export function cleanHTML(message: string): string;
}
declare module "components/chat-message/chat-message.component" {
    import { type CSSResultGroup, nothing } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnIcon from "components/icon/index";
    export type ChatMessageActionType = '' | 'connected.agent' | 'attachment.added' | 'multi.answer' | 'transfer' | 'ended' | 'error' | 'message-sending' | 'customer.ended' | 'customer.connected' | 'customer.disconnected' | 'internal';
    /**
     * @summary A single message in a chat-style conversation: avatar, sender,
     * time, optional badge, and a message bubble with optional actions. Also renders
     * system events (connections, transfers, etc.) as a centred card.
     * @documentation https://zinc.style/components/chat-message
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     *
     * @slot - The message content. Ignored when the `message` attribute is set.
     * @slot badge - Rendered in the header after the sender and time (e.g. an INTERNAL NOTE chip).
     * @slot attachments - Attachments displayed beneath the message content. Use `zn-chat-message-attachment`,
     * which auto-assigns itself to this slot.
     * @slot footer - Content beneath the bubble, such as reactions or a thread summary.
     * @slot edit-dialog-trigger - Action rendered at the end of the bubble (e.g. a remove icon button).
     * @slot edit-dialog - Pass-through for an associated dialog element.
     *
     * @csspart base - The component's base wrapper.
     * @csspart avatar - The avatar column.
     * @csspart body - The header and bubble column.
     * @csspart header - The sender/time/badge row.
     * @csspart bubble - The message bubble.
     * @csspart content - The message content within the bubble.
     * @csspart attachments - The attachments row beneath the message content.
     * @csspart footer - The row beneath the bubble.
     * @csspart system-card - The card rendered for system action types.
     *
     * @cssproperty --message-background - The bubble's background color.
     */
    export default class ZnChatMessage extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
        };
        static readonly SYSTEM_ACTION_TYPES: readonly string[];
        private static readonly DISPLAYED_ACTION_TYPES;
        /** The sender's name, also used for the avatar. */
        sender: string;
        /**
         * The message body as an HTML string. When set, it is sanitized down to formatting tags and
         * http(s) or mailto links, newlines become line breaks and bare URLs become links. When
         * omitted the default slot is rendered instead.
         */
        message: string;
        /** Unix timestamp (seconds) of the message, shown as HH:MM (with date if not today). */
        time: string;
        /** Overrides the avatar source. Defaults to `sender`. */
        avatar: string;
        /** The kind of message. Drives system-card rendering, the sending state and badges. */
        actionType: ChatMessageActionType;
        /** Marks the message as initiated by the customer (affects styling and grouping). */
        customerInitiated: boolean;
        /** Marks the message as initiated by an agent (affects styling and grouping). */
        agentInitiated: boolean;
        /**
         * Renders as a conversation bubble: no avatar, the sender and time inside the bubble, and
         * agent messages aligned to the end.
         */
        bubble: boolean;
        /** Hides the sender's name in the message header. */
        hideSender: boolean;
        /** Whether any element is assigned to the `attachments` slot — drives the attachments row visibility. */
        private hasAttachments;
        /** Whether any element is assigned to the `footer` slot — drives the footer row visibility. */
        private hasFooter;
        connectedCallback(): void;
        protected render(): import("lit-html").TemplateResult<1> | typeof nothing;
        protected firstUpdated(): void;
        private handleAttachmentsSlotChange;
        private syncHasAttachments;
        private syncHasFooter;
        private isSystemMessage;
        private renderSystemCard;
        private systemLabel;
        private renderHeader;
        private renderContent;
        /** HH:MM only — used on the system card. */
        private getTime;
        /** HH:MM, prefixed with the date when the message is not from today. */
        private getSentTime;
    }
}
declare module "components/chat-message/index" {
    import ZnChatMessage from "components/chat-message/chat-message.component";
    export * from "components/chat-message/chat-message.component";
    export default ZnChatMessage;
    global {
        interface HTMLElementTagNameMap {
            'zn-chat-message': ZnChatMessage;
        }
    }
}
declare module "components/chat-message-attachment/chat-message-attachment.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnIcon from "components/icon/index";
    /**
     * @summary A single file or link attachment for a `zn-chat-message` or `zn-content-block`.
     * Renders an icon and a label as a link, styled to match the message's attachments row. It is
     * intended to be used only inside a `zn-chat-message` or `zn-content-block` and is automatically
     * placed in that component's `attachments` slot.
     * @documentation https://zinc.style/components/chat-message-attachment
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     *
     * @slot - The attachment label. Falls back to the `name` attribute when empty.
     *
     * @csspart base - The attachment link.
     * @csspart icon - The leading icon.
     * @csspart label - The attachment label.
     */
    export default class ZnChatMessageAttachment extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
        };
        /** The URL the attachment links to. */
        href: string;
        /** The attachment label (e.g. the file name). Used when the default slot is empty. */
        name: string;
        /** The leading icon name. */
        icon: string;
        /**
         * Where to open the link. Defaults to a new tab. Reflected so the console's
         * pagelet link interception (`[href]:not([target])`) skips the host and the
         * browser handles the click natively (download / new tab) instead of
         * loading the file URL as a pagelet.
         */
        target: string;
        /** Prompt a download rather than navigating to the link. */
        download: boolean;
        connectedCallback(): void;
        protected render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/chat-message-attachment/index" {
    import ZnChatMessageAttachment from "components/chat-message-attachment/chat-message-attachment.component";
    export * from "components/chat-message-attachment/chat-message-attachment.component";
    export default ZnChatMessageAttachment;
    global {
        interface HTMLElementTagNameMap {
            'zn-chat-message-attachment': ZnChatMessageAttachment;
        }
    }
}
declare module "components/chip/chip.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Chips are compact labels for tags, categories and other small pieces of information.
     * @documentation https://zinc.style/components/chip
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     *
     * @csspart base - The component's base wrapper.
     *
     * @cssproperty --chip-color-override - The text, icon and tinted background colour of a `custom` chip.
     */
    export default class ZnChip extends ZincElement {
        static styles: CSSResultGroup;
        icon: string;
        caption: string;
        iconSize: number;
        /** `ai` marks AI-generated content only. */
        type: 'info' | 'success' | 'warning' | 'error' | 'primary' | 'ai' | 'transparent' | 'custom' | 'neutral';
        /** Fills the chip with its type colour. */
        solid: boolean;
        /** Leads the label with a dot in the type colour. */
        dot: boolean;
        /** `small` fits a chip inline with body text or in a dense table row. */
        size: 'small' | 'medium';
        /** Sets the label in the monospace font, for identifiers such as subjects, channels and types. */
        mono: boolean;
        flush: boolean;
        flushX: boolean;
        flushY: boolean;
        private readonly hasSlotController;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/chip/index" {
    import ZnChip from "components/chip/chip.component";
    export * from "components/chip/chip.component";
    export default ZnChip;
    global {
        interface HTMLElementTagNameMap {
            'zn-chip': ZnChip;
        }
    }
}
declare module "components/well/well.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Wells display informational content in a subtle, contained box.
     * @documentation https://zinc.style/components/well
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     * @slot action - Content displayed on the right hand side of the well.
     */
    export default class ZnWell extends ZincElement {
        static styles: CSSResultGroup;
        icon: string;
        inline: boolean;
        /** Renders the default slot inside a `pre` element, preserving whitespace using a monospace font. */
        pre: boolean;
        /** Breaks long unbroken words, so they wrap instead of forcing the well wider. */
        breakLong: boolean;
        /** `small` tightens the padding, for a well nested in dense content such as a step's details. */
        size: 'small' | 'medium';
        private readonly hasSlotController;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/well/index" {
    import ZnWell from "components/well/well.component";
    export * from "components/well/well.component";
    export default ZnWell;
    global {
        interface HTMLElementTagNameMap {
            'zn-well': ZnWell;
        }
    }
}
declare module "components/code-viewer/code-viewer.component" {
    import { type CSSResultGroup, type TemplateResult } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Code viewers show a block of text or JSON with line numbers, JSON highlighting and a copy button.
     * @documentation https://zinc.style/components/code-viewer
     * @status experimental
     * @since 2.0
     *
     * @csspart base - The viewer's wrapper.
     * @csspart bar - The bar above the code.
     * @csspart code - The `<pre>` holding the lines.
     *
     * @cssproperty --zn-code-viewer-background - The block's fill; dark in every theme by default.
     * @cssproperty --zn-code-viewer-max-height - The height the code scrolls past.
     */
    export default class ZnCodeViewer extends ZincElement {
        static styles: CSSResultGroup;
        /** The text to show. A JSON object or array gets the Formatted/Raw switch and highlighting. */
        value: string;
        /** The bar's caption for text that is not JSON. */
        label: string;
        /** Shows JSON on one line, as it arrived, instead of pretty-printed. */
        raw: boolean;
        private copied;
        private copiedTimer;
        private get json();
        /** The text as shown, which is also what Copy copies. */
        get formatted(): string;
        disconnectedCallback(): void;
        private setRaw;
        private copy;
        render(): TemplateResult<1>;
    }
}
declare module "components/code-viewer/index" {
    import ZnCodeViewer from "components/code-viewer/code-viewer.component";
    export * from "components/code-viewer/code-viewer.component";
    export default ZnCodeViewer;
    global {
        interface HTMLElementTagNameMap {
            'zn-code-viewer': ZnCodeViewer;
        }
    }
}
declare module "components/copy-button/copy-button.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import type ZnTooltip from "components/tooltip/index";
    /**
     * @summary Copy buttons copy text to the clipboard and confirm it visually.
     * @documentation https://zinc.style/components/copy-button
     * @status experimental
     * @since 1.0
     */
    export default class ZnCopyButton extends ZincElement {
        static styles: CSSResultGroup;
        copyIcon: HTMLSlotElement;
        successIcon: HTMLSlotElement;
        errorIcon: HTMLSlotElement;
        tooltip: ZnTooltip;
        isCopying: boolean;
        status: 'rest' | 'success' | 'error';
        value: string;
        copyLabel: string;
        src: string;
        size: number;
        /**
         * An id that references an element in the same document from which data will be copied. If both this and `value` are
         * present, this value will take precedence. By default, the target element's `textContent` will be copied. To copy an
         * attribute, append the attribute name wrapped in square brackets, e.g. `from="el[value]"`. To copy a property,
         * append a dot and the property name, e.g. `from="el.value"`.
         */
        from: string;
        render(): import("lit-html").TemplateResult<1>;
        private showStatus;
        private handleCopy;
    }
}
declare module "components/copy-button/index" {
    import ZnCopyButton from "components/copy-button/copy-button.component";
    export * from "components/copy-button/copy-button.component";
    export default ZnCopyButton;
    global {
        interface HTMLElementTagNameMap {
            'zn-copy-button': ZnCopyButton;
        }
    }
}
declare module "internal/overlay-scrollbar" {
    import type { ReactiveController, ReactiveElement } from 'lit';
    /**
     * Draws a scroller's scrollbars over its content, so the content keeps its full size. A styled native scrollbar
     * always takes its own room, so the native ones are hidden and thumbs, inserted as the scroller's next siblings,
     * stand in for them. Styled by `wc.scrollbars`.
     */
    export class OverlayScrollbarController implements ReactiveController {
        private scroller;
        private readonly thumbs;
        private frame;
        private scrollingTimer;
        private readonly resizeObserver;
        private readonly mutationObserver;
        private readonly host;
        private readonly getScroller;
        constructor(host: ReactiveElement, getScroller: () => HTMLElement | null | undefined);
        private createThumb;
        hostConnected(): void;
        hostUpdated(): void;
        hostDisconnected(): void;
        private attach;
        private observeContent;
        private readonly handleSlotChange;
        private readonly handleScroll;
        private readonly sync;
        private place;
        private handleThumbDown;
    }
}
declare module "internal/table-sort" {
    import { type TemplateResult } from 'lit';
    export type SortState = 'ascending' | 'descending' | 'none';
    export function renderSortIcon(state: SortState): TemplateResult;
    export function sortKeyHandler(onSort: () => void): (e: KeyboardEvent) => void;
}
declare module "internal/drag" {
    export interface Point {
        x: number;
        y: number;
    }
    export interface PointerDragHandlers<T> {
        /** The element pressed on, copied to follow the pointer. Null declines the drag. */
        row: (source: T) => HTMLElement | null;
        /** The element that follows the pointer instead of a copy of the row, or null for none. */
        ghost?: (source: T) => HTMLElement | null | undefined;
        /** The cursor shown over the page while dragging. Defaults to a closed hand. */
        cursor?: (source: T) => string;
        /** The element whose nearest scroller scrolls while the pointer sits near its edge. */
        scrollArea?: () => Element | null;
        start?: (source: T) => void;
        move: (point: Point) => void;
        /** `cancel` is set when Escape is pressed or the pointer is lost. */
        end: (point: Point, cancel: boolean) => void;
    }
    /**
     * Drags with pointer events and a copy of the row following the pointer, rather than native drag and drop, which hands
     * the cursor to the browser for the whole drag.
     */
    export class PointerDrag<T> {
        isDragging: boolean;
        private cancelled;
        point: Point;
        private press;
        private ghost;
        private ghostOffset;
        private copied;
        private shield;
        private scroller;
        private scrollFrame;
        private pressRoot;
        private userSelect;
        private readonly handlers;
        private readonly axis;
        constructor(handlers: PointerDragHandlers<T>, axis?: 'vertical' | 'horizontal');
        /** Starts tracking a press; it becomes a drag once the pointer moves, or a touch holds still. */
        handlePointerDown(event: PointerEvent, source: T): void;
        /** Cancels any drag and stops tracking the press. */
        stop(): void;
        private onPointerMove;
        private onPointerUp;
        private onPointerCancel;
        private onTouchMove;
        private cancel;
        private onKeyDown;
        private begin;
        private makeGhost;
        private placeGhost;
        private lift;
        private settle;
        private autoScroll;
        private finish;
        private release;
    }
}
declare module "internal/reorder" {
    import type { FormControlController } from "internal/form";
    import type { ReactiveController, ReactiveControllerHost } from 'lit';
    /** A component whose keyed items can be dragged, or moved by keyboard, into a new order. */
    export interface ReorderHost extends ReactiveControllerHost, HTMLElement {
        /** The item keys in their current order. */
        reorderKeys: () => string[];
        /** Shows the items in a new order. */
        applyReorder: (keys: string[]) => void;
        /** The row drawn for an item, measured to slide it from its old position. */
        reorderRow: (key: string) => HTMLElement | null;
        /** Every element that slides with an item, when more than its row does (a table column's cells). */
        reorderSlides?: (key: string) => HTMLElement[];
        /** Whether an item is pinned where it is; nothing can move past it either. */
        reorderLocked?: (key: string) => boolean;
        /** Where the pointer must be for a drag to land; letting go outside it cancels. Defaults to the rows' parent. */
        reorderArea?: () => HTMLElement | null;
        /** The element that follows the pointer while dragging. Defaults to a copy of the item's row. */
        reorderGhost?: (key: string) => HTMLElement;
        /** Submits the form after each reorder when set: to this URL, or the form's own action when empty. */
        formAction?: string;
        disabled?: boolean;
    }
    export interface ReorderOptions {
        /** Submits through the host's form, which announces the form so a host page can intercept the submit. */
        formControl?: FormControlController;
        /** Fields for a temporary form when the host has a `formaction` but no form of its own. */
        fallbackFields?: () => [string, string][];
        /** Keys that move the focused item. With `alt`, plain arrows are left to navigate between items. */
        modifier?: 'none' | 'alt';
        /** Focuses an item after it moves by keyboard. */
        focus?: (key: string) => void;
        /** Which way the items run: arrow keys, the drag midpoint and the slide follow it. */
        axis?: 'vertical' | 'horizontal';
        /**
         * Leaves the items in place while dragging and tracks `dropIndex` for the host to draw a drop line, moving the item
         * only on drop. Suits items of very different sizes, which would jump under the pointer when moved live.
         */
        indicator?: boolean;
    }
    /**
     * Pointer and keyboard reordering for a keyed list, with the change announced through `zn-change` and `zn-reorder`
     * and, when the host has a `formaction`, submitted with its form.
     */
    export class ReorderController implements ReactiveController {
        /** The item being dragged, styled as its placeholder. */
        draggedKey: string | null;
        /** With `indicator`, the boundary the dragged item would drop at: before the item at this index, or after the last. */
        dropIndex: number | null;
        private readonly host;
        private readonly options;
        private readonly drag;
        private dragKey;
        private startOrder;
        private sliding;
        private listOverflow;
        constructor(host: ReorderHost, options?: ReorderOptions);
        /** Whether a drag is under way, for transitions while items shift. */
        get isDragging(): boolean;
        hostConnected(): void;
        hostDisconnected(): void;
        private get horizontal();
        private get point();
        /** The leading edge of a row along the axis. */
        private start;
        private keys;
        isLocked(key: string): boolean;
        /** A move is allowed when neither the moved item nor any item it would shift past is locked. */
        canMove(fromIndex: number, toIndex: number): boolean;
        canStep(key: string, step: number): boolean;
        /** Moves an item and announces the new order. */
        move(fromIndex: number, toIndex: number): boolean;
        step(key: string, step: number): boolean;
        /** Arrow keys move the item one place and Home/End to either end. Returns whether the key was handled. */
        handleKeyDown(event: KeyboardEvent, key: string): boolean;
        /** Starts tracking a press on an item; it becomes a drag once the pointer moves, or a touch holds still. */
        handlePointerDown(event: PointerEvent, key: string): void;
        private startDrag;
        private area;
        private inArea;
        private hoveredKey;
        /**
         * Moves the dragged item to the hovered one's place, once the pointer crosses that item's midpoint. In a gap
         * between items nothing moves, and letting go there keeps the order so far.
         */
        private dragOver;
        private pastMidpoint;
        private trackDropIndex;
        private setDropIndex;
        private dropTarget;
        private endDrag;
        /** Shows the new order, sliding each row from its old position. */
        reorder(keys: string[]): void;
        private clipWhileSliding;
        private commit;
        private emit;
        /** Submits the host's form when it has a `formaction`. */
        private submit;
    }
    /**
     * The border radius that rounds a row's corners where it meets the corners of the nearest rounded ancestor of `host`
     * that clips it (a flush list in a panel), so a drag placeholder's dashed outline follows the clip there instead of
     * being cut off. Null when nothing rounded clips the row.
     */
    export function clipCornerRadius(host: Element, row: HTMLElement): string | null;
}
declare module "internal/tab-indicator" {
    /**
     * Squishes a sliding tab indicator's height to `--zn-navbar-tab-indicator-squash` during
     * `--zn-navbar-tab-indicator-delay`, then lets it recover as it travels. Does nothing unless a squash is set.
     */
    export function squishTabIndicator(indicator: HTMLElement): void;
    export interface IndicatorEdges {
        left: number;
        right: number;
    }
    /**
     * Slides an indicator, already placed at `to` by `left` and `width`, from the box `from` using only `transform`, so the
     * browser can run it off the main thread while the new tab loads. The edge heading for the new tab moves on
     * `--zn-navbar-tab-indicator-duration`/`-easing`/`-delay`, the other on the `-trail-` tokens, stretching the indicator mid-move.
     */
    export function slideTabIndicator(indicator: HTMLElement, from: IndicatorEdges, to: IndicatorEdges): void;
}
declare module "internal/table-tabs" {
    import { nothing, type ReactiveController, type ReactiveControllerHost, type TemplateResult } from 'lit';
    export interface TableTab {
        value: string;
        label: string;
        count?: number | string;
    }
    export class TabRowController implements ReactiveController {
        private readonly onSelect;
        private indicator;
        private indicatorTab;
        private observer;
        constructor(host: ReactiveControllerHost, opts: {
            onSelect: (value: string) => void;
        });
        hostUpdated(): void;
        hostDisconnected(): void;
        render(tabs: TableTab[], active: string, pill: boolean): TemplateResult | typeof nothing;
        private setIndicator;
        private observeBar;
        /**
         * One indicator shared by every tab, positioned by its two edges as zn-navbar's is: on a tab
         * change the edge nearest the destination leads and the other trails, so it slides across.
         */
        syncTabIndicator(): void;
    }
}
declare module "events/zn-filter-change" {
    export type ZnFilterChangeEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-filter-change': ZnFilterChangeEvent;
        }
    }
}
declare module "events/zn-search-change" {
    export type ZnSearchChangeEvent = CustomEvent<{
        value: string;
        formData: Record<string, any>;
        searchUri?: string;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-search-change': ZnSearchChangeEvent;
        }
    }
}
declare module "components/option/option.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnIcon from "components/icon/index";
    /**
     * @summary Options are the choices inside a select, badge or similar menu.
     * @documentation https://zinc.style/components/option
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     *
     * @slot - The option's label.
     * @slot prefix - Used to prepend an icon or similar element to the menu item.
     * @slot suffix - Used to append an icon or similar element to the menu item.
     *
     * @csspart checked-option-icon - The checked option icon, an `<zn-icon>` element.
     * @csspart base - The component's base wrapper.
     * @csspart label - The option's label.
     * @csspart prefix - The container that wraps the prefix.
     * @csspart suffix - The container that wraps the suffix.
     */
    export default class ZnOption extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
        };
        private cachedTextLabel;
        private readonly localize;
        multiple: boolean;
        defaultSlot: HTMLSlotElement;
        current: boolean;
        hasHover: boolean;
        /**
         * The option's value. When selected, the containing form control will receive this value. The value must be unique
         * from other options in the same group. Values may contain spaces when using JSON array syntax on the parent select.
         */
        value: string;
        /** Draws the option in a disabled state, preventing selection. */
        disabled: boolean;
        selected: boolean;
        connectedCallback(): void;
        private handleDefaultSlotChange;
        private handleMouseEnter;
        private handleMouseLeave;
        handleDisabledChange(): void;
        handleSelectedChange(): void;
        /** Returns a plain text label based on the option's content. */
        getTextLabel(): string;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/option/index" {
    import ZnOption from "components/option/option.component";
    export * from "components/option/option.component";
    export default ZnOption;
    global {
        interface HTMLElementTagNameMap {
            'zn-option': ZnOption;
        }
    }
}
declare module "components/badge/badge.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import type { ZincFormControl } from "internal/zinc-element";
    /**
     * @summary Badges label the status or category of a record, such as "Active" or "Past due".
     * @documentation https://zinc.style/components/badge
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     * @dependency zn-dropdown
     * @dependency zn-menu
     * @dependency zn-menu-item
     * @dependency zn-tooltip
     *
     * @event zn-change - Emitted when an option is picked from the badge's dropdown.
     *
     * @slot - The badge's label, or `<zn-option>` elements to make the badge a clickable select. An option's own `type`
     * and `dot` attributes style the badge while it is selected. With a `name`, the selected value is submitted with its form.
     *
     * @csspart base - The component's base wrapper.
     */
    export default class ZnBadge extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        private readonly formControlController;
        /** `ai` marks AI-generated content only. */
        type: 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'ai';
        size: 'medium' | 'large';
        /** Fills the badge with its type colour. */
        solid: boolean;
        /** Leads the label with a dot in the type colour. */
        dot: boolean;
        /** The selected option's value, when the badge holds `<zn-option>` elements. */
        value: string;
        defaultValue: string;
        /** Submits the selected value under this name. */
        name: string;
        form: string;
        disabled: boolean;
        /** Submits the badge's form as soon as an option is picked. */
        triggerSubmit: boolean;
        /** Tooltip shown on hover, such as "Change status". */
        tooltip: string;
        tooltipPlacement: 'top' | 'right' | 'bottom' | 'left';
        private menuOpen;
        private get options();
        private handleSelect;
        private handleMenuToggle;
        get validity(): ValidityState;
        get validationMessage(): string;
        checkValidity(): boolean;
        reportValidity(): boolean;
        getForm(): HTMLFormElement | null;
        setCustomValidity(): void;
        render(): import("lit-html").TemplateResult<1>;
        private renderBadge;
    }
}
declare module "components/badge/index" {
    import ZnBadge from "components/badge/badge.component";
    export * from "components/badge/badge.component";
    export default ZnBadge;
    global {
        interface HTMLElementTagNameMap {
            'zn-badge': ZnBadge;
        }
    }
}
declare module "internal/anchored-popover" {
    import type { ReactiveController, ReactiveControllerHost } from 'lit';
    export type PopoverHideReason = 'escape' | 'outside' | 'api';
    interface AnchoredPopoverOptions {
        /** Selector, in the host's shadow root, of the element the popover hangs from. */
        trigger: string;
        /** Selector, in the host's shadow root, of the popover. */
        popover: string;
        /** The popover's rendered width in px, used to keep it on screen. */
        width: () => number;
        /** Which trigger edge the popover lines up with; it flips when that would run off screen. */
        align: 'start' | 'end';
        /** Called whenever the popover closes, with how it was closed. */
        onHide?: (reason: PopoverHideReason) => void;
        /**
         * Selectors, in the popover, tried in order for the element to focus once it opens. When set, focus goes back to the
         * trigger as it closes, unless it has already moved somewhere else.
         */
        focus?: string[];
    }
    /**
     * A fixed-position popover anchored under a trigger in the host's shadow root, closed by Escape or a click outside
     * both. Fixed so a panel's overflow can't clip it.
     */
    export class AnchoredPopoverController implements ReactiveController {
        open: boolean;
        position: {
            top: number;
            left: number;
        };
        private readonly host;
        private readonly opts;
        private observed;
        private readonly resizes;
        constructor(host: ReactiveControllerHost & HTMLElement, opts: AnchoredPopoverOptions);
        hostConnected(): void;
        hostDisconnected(): void;
        hostUpdated(): void;
        private refit;
        get style(): string;
        show(): void;
        hide(reason?: PopoverHideReason): void;
        trigger(): HTMLElement | null;
        private popover;
        private focusIsLost;
        private focusTrigger;
        private place;
        private outsideClick;
        private keydown;
        private reposition;
    }
}
declare module "utilities/lit-to-html" {
    import { type TemplateResult } from "lit";
    export function litToHTML<T extends HTMLElement>(templateResult: TemplateResult): T | null;
}
declare module "utilities/color" {
    export type ColorFormat = 'hex' | 'rgb' | 'hsl' | 'oklch';
    /** Red, green and blue, each 0-255. */
    export type Rgb = [number, number, number];
    /** Hue 0-360, saturation and value 0-1. */
    export type Hsv = [number, number, number];
    export function hsvToRgb(h: number, s: number, v: number): Rgb;
    export function rgbToHsv(r: number, g: number, b: number): Hsv;
    /** Rounded to whole degrees and percentages. */
    export function rgbToHsl(r: number, g: number, b: number): [number, number, number];
    /** Saturation and lightness are percentages. */
    export function hslToRgb(h: number, s: number, l: number): Rgb;
    /** Lightness 0-1, chroma (about 0-0.4), hue in degrees. */
    export function rgbToOklch(r: number, g: number, b: number): [number, number, number];
    /** Colours outside sRGB are clamped into it. */
    export function oklchToRgb(L: number, C: number, H: number): Rgb;
    /** OKLCH as shown to people: lightness as a percentage to 1dp, chroma to 3dp, hue to 1dp. */
    export function oklchParts(rgb: Rgb): [number, number, number];
    export const toHex: (rgb: Rgb) => string;
    /** The format a colour is written in, or null for a name, a token or anything that isn't a colour. */
    export function detectColorFormat(value: string): ColorFormat | null;
    /** Any CSS colour (hex, rgb(), hsl(), oklch(), a name or var(--token)) as RGB, or null when it isn't one. */
    export function parseColor(value: string): Rgb | null;
    /** Writes a colour out in the given format, e.g. `#085EFD`, `rgb(8, 94, 253)`, `hsl(219, 98%, 51%)` or `oklch(58.4% 0.226 262.5)`. */
    export function formatColor(rgb: Rgb, format: ColorFormat): string;
}
declare module "components/slash-menu/slash-menu-items" {
    export interface SlashMenuItem {
        /** The text shown in the menu. */
        label: string;
        /** The text inserted into the field. Omit for items handled entirely by the `zn-slash-select` event. */
        value?: string;
        /** Icon shown against the item, e.g. `tag@lu`. */
        icon?: string;
        /** Supporting text shown under the label. */
        description?: string;
        /** Extra terms the item can be found by. */
        keywords?: string | string[];
        /** Heading the item is listed under. Items without a group are listed first, in source order. */
        group?: string;
        /** Overrides the position of the item within its match band. Lower sorts first. */
        order?: number;
        /** Identifier passed through on `zn-slash-select`, for items that do something other than insert text. */
        action?: string;
        /** Where the caret lands after insertion, as an offset into `value`. Defaults to the end. */
        caretOffset?: number;
        /** Listed, but not selectable. */
        disabled?: boolean;
    }
    /**
     * Registers a named, reusable set of insertions, so a list defined once (e.g. the merge fields
     * allowed in legal copy) can be referenced from markup with `slash-preset="<name>"`.
     */
    export function registerSlashMenuPreset(name: string, items: SlashMenuItem[]): void;
    /** Removes a preset registered with `registerSlashMenuPreset`. */
    export function unregisterSlashMenuPreset(name: string): void;
    /** The names of every registered preset. */
    export function slashMenuPresetNames(): string[];
    /** Resolves one or more preset names (comma separated, or an array) to their items. */
    export function getSlashMenuPreset(names: string | string[]): SlashMenuItem[];
    /**
     * Parses the `slash-items` attribute. Accepts a JSON array of items, or the shorthand
     * `Label={{TOKEN}}, Other={{OTHER}}` (the label may be omitted to use the token as its own label).
     */
    export function parseSlashItems(value: string | null | undefined): SlashMenuItem[];
    /** Filters and ranks items against a query. An empty query keeps every item in its declared order. */
    export function filterSlashItems(items: SlashMenuItem[], query: string): SlashMenuItem[];
    /** The identity an item is remembered by in a menu's recently used list. */
    export function slashItemKey(item: SlashMenuItem): string;
    /** The keys of the items most recently chosen from the menu stored under `key`, newest first. */
    export function readRecentSlashItems(key: string): string[];
    /** Moves an item to the front of the recently used list stored under `key`, and returns the list. */
    export function recordRecentSlashItem(key: string, item: SlashMenuItem): string[];
    /** Forgets the recently used items stored under `key`. */
    export function clearRecentSlashItems(key: string): void;
}
declare module "components/slash-menu/slash-menu.component" {
    import ZincElement from "internal/zinc-element";
    import ZnIcon from "components/icon/index";
    import type { CSSResultGroup, PropertyValues, TemplateResult } from 'lit';
    import type { Placement, VirtualElement } from '@floating-ui/dom';
    import type { SlashMenuItem } from "components/slash-menu/slash-menu-items";
    export const SLASH_ITEM_SELECT = "zn-slash-item-select";
    /**
     * @summary A keyboard-driven list of insertions, anchored to the caret of the field that opened it.
     * @documentation https://zinc.style/components/slash-menu
     * @status experimental
     * @since 1.1
     *
     * @dependency zn-icon
     *
     * @event zn-slash-item-select - Emitted when an item is chosen. Does not cross shadow boundaries; the
     *  component driving the menu (e.g. `zn-textarea`) re-emits it as `zn-slash-select`.
     *
     * @csspart panel - The floating panel that holds the list.
     * @csspart list - The scrolling list of items.
     * @csspart item - An item in the list.
     * @csspart icon - The chip holding an item's icon.
     * @csspart group-heading - A group heading between items.
     * @csspart divider - The rule closing the recently used section, when the items below it have no heading of their own.
     * @csspart footer - The truncation footer, shown when not every match fits.
     * @csspart hints - The pinned footer of keyboard hints.
     * @csspart hint - A single keyboard hint within the footer.
     * @csspart hint-key - The key shown against a hint.
     *
     * @cssproperty --slash-menu-width - The width of the panel.
     * @cssproperty --slash-menu-border-radius - The corner radius of the panel.
     * @cssproperty --slash-menu-item-border-radius - The corner radius of the items and their icon chips.
     * @cssproperty --slash-menu-max-height - The maximum height of the panel before it scrolls.
     */
    export default class ZnSlashMenu extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
        };
        private panel;
        private list;
        private stopAutoUpdate?;
        /** Whether the menu is showing. */
        open: boolean;
        /** The items to list. Already filtered — the menu displays what it is given. */
        items: SlashMenuItem[];
        /** The query the items were matched against, shown in the heading. */
        query: string;
        /** The name the list is announced by when there is no query. */
        heading: string;
        /** Shown in place of the list when there are no items. */
        emptyText: string;
        /** The most items to render at once. Remaining matches are reported in the footer. */
        maxItems: number;
        /** Hides the insertion key (the item's value) normally shown against each item. */
        hideKeys: boolean;
        /** Hides the pinned footer of keyboard hints. */
        hideHints: boolean;
        /**
         * Remembers the items chosen here and lists the most recent of them first, under their own heading.
         * The key scopes the list to where the menu is used, so each place keeps its own history in
         * `localStorage`. Leave unset to offer no recently used section.
         */
        recentKey: string;
        /** The most recently used items to list. */
        maxRecent: number;
        /** The heading shown above the recently used items. */
        recentHeading: string;
        /** The element or caret rect the panel is positioned against. */
        anchor: Element | VirtualElement | null;
        /** The preferred placement of the panel. */
        placement: Placement;
        /** The gap between the caret and the panel. */
        distance: number;
        private activeIndex;
        private recentKeys;
        /** How many recently used items the last update listed, to spot the list appearing or reordering. */
        private recentCount;
        private get listItems();
        /**
         * The remembered items that are in the current list, newest first. Only offered without a query —
         * once the user is searching, the ranked matches are the better answer.
         */
        private get recentItems();
        private get visibleItems();
        /** The item that Enter would insert. */
        get activeItem(): SlashMenuItem | undefined;
        show(): void;
        hide(): void;
        /** Forgets the items remembered under `recent-key`. */
        clearRecent(): void;
        /** Sets the active item by index, wrapping at both ends and skipping disabled items. */
        setActiveIndex(index: number): void;
        /** Moves the active item by `delta` places. */
        moveActive(delta: number): void;
        /** Chooses the active item, as pressing Enter would. */
        selectActive(): void;
        /** Recalculates the panel's position against its anchor. */
        reposition(): void;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private showPanelPopover;
        private hidePanelPopover;
        private startPositioner;
        private stopPositioner;
        private position;
        private selectItem;
        private scrollActiveIntoView;
        private readonly handleItemMouseDown;
        protected willUpdate(changed: PropertyValues): void;
        protected updated(changed: PropertyValues): void;
        private renderItem;
        private renderItems;
        private renderHint;
        private renderHints;
        render(): TemplateResult<1>;
    }
}
declare module "utilities/caret-position" {
    export interface CaretCoordinates {
        top: number;
        left: number;
        height: number;
    }
    export type TextField = HTMLTextAreaElement | HTMLInputElement;
    /**
     * Measures where the caret sits inside a text field, relative to the field's own top/left corner.
     * There is no browser API for this, so the field is mirrored into an off-screen div and the offset
     * of a marker span at `index` is read back.
     */
    export function getCaretCoordinates(field: TextField, index: number): CaretCoordinates;
    /**
     * Projects measured caret coordinates onto the viewport, clamped to the field's box so a caret
     * scrolled out of view doesn't drag anchored content off with it. Split from the measurement so a
     * cached measurement can be re-projected as the field scrolls or moves.
     */
    export function caretRectFrom(field: TextField, { top, left, height }: CaretCoordinates): DOMRect;
    /** The caret's position as a viewport rect. */
    export function getCaretRect(field: TextField, index: number): DOMRect;
}
declare module "components/slash-menu/slash-menu-controller" {
    import type { TextField } from "utilities/caret-position";
    import type { ReactiveController, ReactiveControllerHost } from 'lit';
    import type { SlashMenuItem } from "components/slash-menu/slash-menu-items";
    import type ZnSlashMenu from "components/slash-menu/slash-menu.component";
    export interface SlashMenuControllerOptions {
        /**
         * Resolves the menu to render results into. Called the first time the menu is needed, so the host
         * can render it lazily; may return a promise (e.g. after awaiting `updateComplete`).
         */
        menu: () => ZnSlashMenu | null | Promise<ZnSlashMenu | null>;
        /** The available items, unfiltered. Receives the current query so lists can be resolved remotely. */
        items: (query: string) => SlashMenuItem[] | Promise<SlashMenuItem[]>;
        /** The characters that open the menu. Defaults to `/`. */
        trigger?: () => string;
        /** Called before an item is inserted. Return `false` to handle the item yourself. */
        onSelect?: (item: SlashMenuItem, query: string) => boolean;
        /** Called after an item's value has been written into the field. */
        onInsert?: (item: SlashMenuItem, value: string) => void;
    }
    /**
     * Drives a slash menu for a plain `<textarea>` or `<input>`: watches the caret for the trigger
     * sequence, resolves and filters items, and inserts the chosen value.
     *
     * The host owns the field and the menu element; this controller owns the interaction.
     */
    export class SlashMenuController implements ReactiveController {
        private readonly host;
        private readonly options;
        private readonly caretAnchor;
        private field;
        private menu;
        private triggerIndex;
        private query;
        /** Trigger position the user dismissed with Escape; the menu stays shut until they move off it. */
        private dismissedIndex;
        private resolveToken;
        private inserting;
        private isOpen;
        private listening;
        /** Caret measurement is the expensive part of positioning, so the last one is reused. */
        private measured?;
        constructor(host: ReactiveControllerHost & HTMLElement, options: SlashMenuControllerOptions);
        /** Whether the menu is currently showing. */
        get open(): boolean;
        hostConnected(): void;
        hostDisconnected(): void;
        /** Starts watching a field. Safe to call repeatedly with the same field. */
        attach(field: TextField): void;
        /** Stops watching the current field and closes the menu. */
        detach(): void;
        private addListeners;
        private removeListeners;
        /** Closes the menu without marking the trigger as dismissed. */
        close(): void;
        /** Opens the menu at the caret, as a toolbar button or keyboard shortcut would. */
        requestOpen(): void;
        private caretRect;
        private readonly handleInput;
        private readonly handleCaretMove;
        private readonly handleKeyUp;
        private readonly handleBlur;
        private readonly handleScroll;
        private readonly handleKeyDown;
        private readonly handleItemSelect;
        private detect;
        private resolve;
        private select;
        private replace;
    }
}
declare module "components/slash-menu/index" {
    import ZnSlashMenu from "components/slash-menu/slash-menu.component";
    export * from "components/slash-menu/slash-menu.component";
    export * from "components/slash-menu/slash-menu-controller";
    export * from "components/slash-menu/slash-menu-items";
    export default ZnSlashMenu;
    global {
        interface HTMLElementTagNameMap {
            'zn-slash-menu': ZnSlashMenu;
        }
    }
}
declare module "components/color-picker/color-picker.component" {
    import { type ColorFormat } from "utilities/color";
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary A colour panel: a saturation/brightness area, a hue slider and the colour's HEX, RGB, HSL and OKLCH values.
     * @documentation https://zinc.style/components/color-picker
     * @status experimental
     * @since 1.0
     *
     * @event zn-input - Emitted when the colour or the format being worked in changes.
     *
     * @csspart base - The component's base wrapper.
     */
    export default class ZnColorPicker extends ZincElement {
        static styles: CSSResultGroup;
        area: HTMLElement;
        /** The colour, in any CSS colour syntax. Reads back as `#RRGGBB`. */
        value: string;
        /** The format being worked in. Focusing or editing a row switches to that row's format. */
        format: ColorFormat;
        label: string;
        private hsv;
        private editing;
        private get rgb();
        connectedCallback(): void;
        /** Moves focus to the colour area. */
        focus(options?: FocusOptions): void;
        handleValueChange(): void;
        private adopt;
        private commit;
        private useFormat;
        private pick;
        private handleAreaPointerDown;
        private handleAreaPointerMove;
        private handleAreaPointerUp;
        private handleAreaKeyDown;
        private handleHueInput;
        private field;
        private num;
        private handleFieldFocus;
        private handleFieldInput;
        private handleFieldBlur;
        /** The colour a row describes once `value` is written into its `key` field, or null when that value is out of range. */
        private readField;
        protected updated(changed: PropertyValues): void;
        private renderTrio;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/color-picker/index" {
    import ZnColorPicker from "components/color-picker/color-picker.component";
    export * from "components/color-picker/color-picker.component";
    export default ZnColorPicker;
    global {
        interface HTMLElementTagNameMap {
            'zn-color-picker': ZnColorPicker;
        }
    }
}
declare module "components/slash-item/slash-item.component" {
    import ZincElement from "internal/zinc-element";
    import type { CSSResultGroup } from 'lit';
    import type { SlashMenuItem } from "components/slash-menu/index";
    /**
     * @summary Declares a single insertion for a slash menu. Renders nothing itself — it describes an
     *  entry for the component it is slotted into, e.g. `<zn-textarea>`'s `slash-items` slot.
     * @documentation https://zinc.style/components/slash-item
     * @status experimental
     * @since 1.1
     *
     * @slot - The text to insert, for values that are long or span multiple lines. Ignored when the
     *  `value` attribute is set.
     */
    export default class ZnSlashItem extends ZincElement {
        static styles: CSSResultGroup;
        /** The text shown in the menu. */
        label: string;
        /** The text inserted into the field. Falls back to this element's text content. */
        value: string;
        /** Icon shown against the item, e.g. `tag@lu`. */
        icon: string;
        /** Supporting text shown under the label. */
        description: string;
        /** Extra terms the item can be found by, comma separated. */
        keywords: string;
        /** Heading the item is listed under. */
        group: string;
        /** Overrides the item's position in the menu. Lower sorts first. */
        order: number;
        /** Where the caret lands after insertion, as an offset into the inserted value. */
        caretOffset: number;
        /** Identifier passed through on `zn-slash-select`, for items that do something other than insert. */
        action: string;
        /** Listed, but not selectable. */
        disabled: boolean;
        /** The item as the slash menu consumes it. */
        toSlashMenuItem(): SlashMenuItem;
        private get insertValue();
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/slash-item/index" {
    import ZnSlashItem from "components/slash-item/slash-item.component";
    export * from "components/slash-item/slash-item.component";
    export default ZnSlashItem;
    global {
        interface HTMLElementTagNameMap {
            'zn-slash-item': ZnSlashItem;
        }
    }
}
declare module "components/input/input.component" {
    import { type ColorFormat } from "utilities/color";
    import { type SlashMenuItem } from "components/slash-menu/index";
    import ZincElement from "internal/zinc-element";
    import ZnColorPicker from "components/color-picker/index";
    import ZnIcon from "components/icon/index";
    import ZnPopup from "components/popup/index";
    import ZnSlashItem from "components/slash-item/index";
    import ZnSlashMenu from "components/slash-menu/index";
    import ZnTooltip from "components/tooltip/index";
    import type { ZincFormControl } from "internal/zinc-element";
    /** How far along its track a range value sits, as a 0–100 percentage. Defaults match the native 0–100 range. */
    export function rangeFillPercent(value: unknown, min: unknown, max: unknown): number;
    /**
     * @summary Inputs collect data from the user.
     * @documentation https://zinc.style/components/input
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-color-picker
     * @dependency zn-icon
     * @dependency zn-popup
     * @dependency zn-tooltip
     *
     * @event zn-blur - Emitted when the control loses focus.
     * @event zn-change - Emitted when an alteration to the control's value is committed by the user.
     * @event zn-clear - Emitted when the clear button is activated.
     * @event zn-focus - Emitted when the control gains focus.
     * @event zn-input - Emitted when the control receives input.
     * @event zn-invalid - Emitted when the form control has been checked for validity and its constraints aren't satisfied.
     *
     * @slot label - The input's label. Alternatively, you can use the `label` attribute.
     * @slot label-tooltip - Used to add text that is displayed in a tooltip next to the label. Alternatively, you can use the `label-tooltip` attribute.
     * @slot context-note - Used to add contextual text that is displayed above the input, on the right. Alternatively, you can use the `context-note` attribute. Range inputs display their live value here unless this is set.
     * @slot prefix - Used to prepend a presentational icon or similar element to the input.
     * @slot suffix - Used to append a presentational icon or similar element to the input.
     * @slot clear-icon - An icon to use in lieu of the default clear icon.
     * @slot show-password-icon - An icon to use in lieu of the default show password icon.
     * @slot hide-password-icon - An icon to use in lieu of the default hide password icon.
     * @slot help-text - Text that describes how to use the input. Alternatively, you can use the `help-text` attribute.
     * @slot slash-items - `<zn-slash-item>` elements describing the insertions offered by the slash menu. Items are
     *  picked up wherever they sit inside the input, so this slot name is optional.
     * @slot slash-menu - A `<zn-slash-menu>` to use instead of the built-in one, so its heading, sizing and styling can
     *  be set in markup. Any `<zn-slash-item>` children of it become the menu's items.
     *
     * @dependency zn-slash-item
     * @dependency zn-slash-menu
     *
     * @event zn-slash-select - Emitted when a slash menu item is chosen. Cancelable — call `preventDefault()` to
     *  suppress the insertion and handle the item yourself.
     * @event zn-slash-insert - Emitted after a slash menu item's value has been inserted.
     *
     * @csspart form-control - The form control that wraps the label, input, and help text.
     * @csspart slash-menu - The slash menu shown at the caret.
     * @csspart form-control-label - The label's wrapper.
     * @csspart form-control-input - The input's wrapper.
     * @csspart form-control-help-text - The help text's wrapper.
     * @csspart base - The component's base wrapper.
     * @csspart input - The internal `<input>` control.
     * @csspart prefix - The container that wraps the prefix.
     * @csspart clear-button - The clear button.
     * @csspart password-toggle-button - The password toggle button.
     * @csspart suffix - The container that wraps the suffix.
     * @csspart color-swatch - The swatch that opens the colour panel on colour inputs.
     * @csspart color-picker - The colour panel.
     *
     * @cssproperty --zn-range-track-height - The height of a range input's track.
     * @cssproperty --zn-range-track-color - The color of a range input's track.
     * @cssproperty --zn-range-thumb-size - The diameter of a range input's thumb.
     * @cssproperty --zn-range-thumb-color - The color of a range input's thumb.
     * @cssproperty --zn-range-fill-color - The color of a range input's track between its start and the thumb.
     */
    export default class ZnInput extends ZincElement implements ZincFormControl {
        static styles: import("lit").CSSResult[];
        static dependencies: {
            'zn-color-picker': typeof ZnColorPicker;
            'zn-icon': typeof ZnIcon;
            'zn-popup': typeof ZnPopup;
            'zn-slash-item': typeof ZnSlashItem;
            'zn-slash-menu': typeof ZnSlashMenu;
            'zn-tooltip': typeof ZnTooltip;
        };
        private readonly formControlController;
        private readonly hasSlotController;
        private readonly localize;
        private readonly slashController;
        input: HTMLInputElement;
        colorSwatch: HTMLButtonElement;
        colorPanel: ZnColorPicker;
        colorPopup: ZnPopup;
        slashMenuElement: ZnSlashMenu | null;
        private hasFocus;
        /** Renders the slash menu only once it has been needed, keeping unused inputs cheap. */
        private hasSlashMenu;
        private isUserTyping;
        private colorOpen;
        private colorInvalid;
        private escapeSwallowed;
        title: string;
        private __numberInput;
        private __dateInput;
        /**
         * The type of input. Works the same as native `<input>` element. But only a subset of types is supported. Defaults
         * to `text`
         */
        type: 'color' | 'currency' | 'date' | 'datetime-local' | 'email' | 'number' | 'password' | 'range' | 'search' | 'tel' | 'text' | 'time' | 'url';
        /** The name of the input, submitted as a name/value pair with form data. */
        name: string;
        /** The current value of the input, submitted as a name/value pair with form data. */
        value: any;
        /** The default value of the form control. Primarily used for resetting the form control. */
        defaultValue: string;
        /** The inputs size **/
        size: 'x-small' | 'small' | 'medium' | 'large';
        /** Draws a pill-styled input **/
        pill: boolean;
        /** The inputs label. If you need to display HTML, use the `label` slot. **/
        label: string;
        /** Text that appears in a tooltip next to the label. If you need to display HTML in the tooltip, use the
         * `label-tooltip` slot.
         * **/
        labelTooltip: string;
        /**
         * Text that appears above the input, on the right, to add additional context. If you need to display HTML
         * in this text, use the `context-note` slot instead
         */
        contextNote: string;
        /** The input's help text. If you need to display HTML, use the `help-text` slot instead. **/
        helpText: string;
        /** Adds a clear button when the input is not empty **/
        clearable: boolean;
        /** Adds the default optional icon for this input type. Currently only types `email` and `tel` have a default
         * optional icon.
         */
        optionalIcon: boolean;
        /** Disables the input **/
        disabled: boolean;
        /** Fills the input background white **/
        filled: boolean;
        /** Placeholder text to show as a hint when the input is empty. */
        placeholder: string;
        /** Makes the input read-only **/
        readonly: boolean;
        /** Adds a button to toggle the passwords visibility, only applies to password types **/
        passwordToggle: boolean;
        /** Determines whether or no the password is currently visible. Only applies to password types **/
        passwordVisible: boolean;
        /** Hides the increment/decrement buttons on number inputs **/
        noSpinButtons: boolean;
        /**
         * The format a colour input writes its value in. Typing a colour in another format, or working in another format's
         * row of the colour panel, switches to that format. Only applies when type is 'color'.
         */
        colorFormat: ColorFormat;
        /**
         * Appended to the value that range inputs display above the track, on the right, e.g. `rem`. Only applies when type
         * is 'range' and no `context-note` is set.
         */
        valueSuffix: string;
        /**
         * By default, form-controls are associated with the nearest containing `<form>` element. This attribute allows you
         * to place the form control outside a form and associate it with the form that has this `id`. The form must be
         * in the same document or shadow root for this to work.
         */
        form: string;
        /** Makes the input a required field. */
        required: boolean;
        /** Short text shown next to the label, styled like the help text, e.g. `optional`. */
        labelNote: string;
        /** A regular expression pattern to validate input against. */
        pattern: string;
        /** The minimum length of input that will be considered valid. */
        minlength: number;
        /** The maximum length of input that will be considered valid. */
        maxlength: number;
        /** The input's minimum value. Only applies to date and number input types. */
        min: number | string;
        /** The input's maximum value. Only applies to date and number input types. */
        max: number | string;
        /**
         * Specifies the granularity that the value must adhere to, or the special value `any` which means no stepping is
         * implied, allowing any numeric value. Only applies to date and number input types.
         */
        step: number | 'any';
        /** Controls whether and how text input is automatically capitalized as it is entered by the user. */
        autocapitalize: 'off' | 'none' | 'on' | 'sentences' | 'words' | 'characters';
        /** Indicates whether the browser's autocorrect feature is on or off. */
        autocorrect: 'off' | 'on';
        /**
         * Specifies what permission the browser has to provide assistance in filling out form field values. Refer to
         * [this page on MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete) for available values.
         */
        autocomplete: string;
        /** Indicates that the input should receive focus on page load. */
        autofocus: boolean;
        /** Used to customize the label or icon of the Enter key on virtual keyboards. */
        enterkeyhint: 'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';
        /** Enables spell checking on the input. */
        spellcheck: boolean;
        /**
         * Tells the browser what type of data will be entered by the user, allowing it to display the appropriate virtual
         * keyboard on supportive devices.
         */
        inputmode: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';
        /**
         * Quick insertions offered by the slash menu. Accepts a JSON array of items, or the shorthand
         * `Brand name={{BRAND_NAME}}, Support email={{SUPPORT_EMAIL}}`. Can also be set as an array of
         * `SlashMenuItem` objects in JavaScript.
         */
        slashItems: SlashMenuItem[];
        /** Names of item sets registered with `registerSlashMenuPreset`, comma separated. */
        slashPreset: string;
        /** The characters that open the slash menu. */
        slashTrigger: string;
        /** The name the slash menu's list is announced by. */
        slashHeading: string;
        /** Hides the insertion keys normally shown against the slash menu's items. */
        slashHideKeys: boolean;
        /**
         * Lists the items most recently chosen here above the rest, remembered in `localStorage` under this
         * key. Share a key between the fields that should share a history; leave unset to offer no such list.
         */
        slashRecentKey: string;
        /**
         * Resolves additional items each time the menu opens, for lists that come from elsewhere (e.g. an
         * API). Receives the current query and may return a promise. JavaScript only.
         */
        slashItemsProvider?: (query: string) => SlashMenuItem[] | Promise<SlashMenuItem[]>;
        /**
         * When enabled, pressing enter will always submit the surrounding form, even when the form uses
         * enter-navigation to move between fields.
         */
        triggerSubmit: boolean;
        /**
         * Gets or sets the current value as `date` object. Returns `null` if the value can't be converted. This will use
         * the native `<input type="{{type}}">` implementation and may result in an error.
         */
        get valueAsDate(): Date | null;
        set valueAsDate(newValue: Date | null);
        /** Gets or sets the current value as a number. Return `null` if the value can't be converted. */
        get valueAsNumber(): number;
        set valueAsNumber(newValue: number);
        /** Gets the validity state object */
        get validity(): ValidityState;
        /** Gets the validation message */
        get validationMessage(): string;
        private validateMinMax;
        /**
         * A colour value as it should be shown: kept as written when it is already a tidy value in the current format (so
         * `oklch(70% 0.15 250)` isn't nudged by rounding), otherwise written out in full. Anything that isn't a colour is
         * returned untouched.
         */
        private tidyColor;
        private get colorText();
        private get colorHex();
        private commitColor;
        private handleBlur;
        private handleChange;
        private handleClearClick;
        private handleFocus;
        private handleInput;
        private handleInvalid;
        private syncEmailDisplay;
        private handleKeyDown;
        /** Whether the value has reached `limit`; `direction` 1 checks a maximum, -1 a minimum. */
        private isAtLimit;
        private handleStep;
        private handlePasswordToggle;
        private handleColorSwatchClick;
        private openColorPanel;
        private closeColorPanel;
        private handleColorDocumentMouseDown;
        private handleColorDocumentKeyDown;
        private handleColorPanelInput;
        private focusInput;
        protected firstUpdated(): void;
        disconnectedCallback(): void;
        /** The insertions the slash menu offers, gathered from every source, in the order they were declared. */
        resolveSlashItems(search?: string): Promise<SlashMenuItem[]>;
        /** Opens the slash menu at the caret, inserting the trigger if it isn't already there. */
        showSlashMenu(): Promise<void>;
        /** Closes the slash menu. */
        hideSlashMenu(): void;
        private slottedSlashItems;
        private mountSlashMenu;
        handleDisabledChange(): void;
        handleStepChange(): void;
        handleValueChange(): Promise<void>;
        handleColorFormatChange(): void;
        /** Sets focus on the input. */
        focus(options?: FocusOptions): void;
        /** Removes focus from the input. */
        blur(): void;
        /** Selects all the text in the input. */
        select(): void;
        /** Sets the start and end positions of the text selection (0-based). */
        setSelectionRange(selectionStart: number, selectionEnd: number, selectionDirection?: 'forward' | 'backward' | 'none'): void;
        /** Replaces a range of text with a new string. */
        setRangeText(replacement: string, start?: number, end?: number, selectMode?: 'select' | 'start' | 'end' | 'preserve'): void;
        /** Displays the browser picker for an input element (only works if the browser supports it for the input type). */
        showPicker(): void;
        /** Increments the value of a numeric input type by the value of the step attribute. */
        stepUp(): void;
        /** Decrements the value of a numeric input type by the value of the step attribute. */
        stepDown(): void;
        /** Checks the validity but does not show a validation message. Returns `true` when valid and `false` when invalid. */
        checkValidity(): boolean;
        /** Gets the associated form, if one exists. */
        getForm(): HTMLFormElement | null;
        /** Checks for validity and shows the browser's validation message if the control is invalid. */
        reportValidity(): boolean;
        /** Sets a custom validation message. Pass an empty string to restore validity. */
        setCustomValidity(message: string): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/input/index" {
    import ZnInput from "components/input/input.component";
    export * from "components/input/input.component";
    export default ZnInput;
    global {
        interface HTMLElementTagNameMap {
            'zn-input': ZnInput;
        }
    }
}
declare module "internal/conditional" {
    import type { ReactiveController, ReactiveControllerHost } from 'lit';
    export interface ConditionalHost {
        conditional: string;
        requires: string;
        disabled: boolean;
    }
    /**
     * A reactive controller that drives the host's disabled state from other form
     * controls: `conditional` disables the host once a linked control has a value,
     * `requires` keeps it disabled until every named control has one.
     */
    export class ConditionalController implements ReactiveController {
        host: ReactiveControllerHost & Element & ConditionalHost;
        private conditionals;
        private required;
        private initiallyDisabled;
        private forms;
        private readonly handleChange;
        private readonly handleReset;
        constructor(host: ReactiveControllerHost & Element & ConditionalHost);
        /** Call from the host's `firstUpdated()` to parse IDs, find elements, attach listeners, and run the initial check. */
        setup(): void;
        /** Resolve a comma-separated list of ids or names to the controls they name. */
        private resolve;
        hostConnected(): void;
        hostDisconnected(): void;
        /** Re-evaluate the conditional state. Call from the host when needed. */
        check(): void;
        private checkConditionals;
    }
}
declare module "components/opt-group/opt-group.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Groups options within a `<zn-select>` under a labeled header, similar to `<optgroup>` in native HTML.
     * @documentation https://zinc.style/components/opt-group
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot for `<zn-option>` elements.
     *
     * @csspart base - The component's base wrapper.
     * @csspart label - The group label element.
     */
    export default class ZnOptGroup extends ZincElement {
        static styles: CSSResultGroup;
        /** The label for the opt-group, displayed as a non-selectable header above the grouped options. */
        label: string;
        /** Disables all options within the group. */
        disabled: boolean;
        connectedCallback(): void;
        handleLabelChange(): void;
        handleDisabledChange(): void;
        /** @internal - Updates visibility of the group based on whether any child options are visible. */
        updateVisibility(): void;
        /**
         * @internal - Marks the group as the first visible one so it doesn't draw a separator against the top of the
         * listbox. Structural `:first-child` can't see that earlier siblings were hidden by a search filter.
         */
        updateSeparator(): void;
        private static isRendered;
        render(): import("lit-html").TemplateResult<1>;
        private handleSlotChange;
        private propagateDisabled;
    }
}
declare module "components/opt-group/index" {
    import ZnOptGroup from "components/opt-group/opt-group.component";
    export * from "components/opt-group/opt-group.component";
    export default ZnOptGroup;
    global {
        interface HTMLElementTagNameMap {
            'zn-opt-group': ZnOptGroup;
        }
    }
}
declare module "events/zn-remove" {
    export type ZnRemoveEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-remove': ZnRemoveEvent;
        }
    }
}
declare module "components/select/select.component" {
    import { FormControlController } from "internal/form";
    import ZincElement from "internal/zinc-element";
    import ZnChip from "components/chip/index";
    import ZnIcon from "components/icon/index";
    import ZnOptGroup from "components/opt-group/index";
    import ZnOption from "components/option/index";
    import ZnPopup from "components/popup/index";
    import type { CSSResultGroup, PropertyValues, TemplateResult } from 'lit';
    import type { ZincFormControl } from "internal/zinc-element";
    /**
     * @summary Selects let users choose items from a menu of predefined options.
     * @documentation https://zinc.style/components/select
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     * @dependency zn-opt-group
     * @dependency zn-option
     * @dependency zn-popup
     * @dependency zn-tag
     *
     * @slot - The listbox options. Must be `<zn-option>` elements. You can use `<zn-opt-group>` to group options under a labeled header, or `<zn-divider>` to group items visually.
     * @slot label - The input's label. Alternatively, you can use the `label` attribute.
     * @slot label-tooltip - Used to add text that is displayed in a tooltip next to the label. Alternatively, you can use the `label-tooltip` attribute.
     * @slot context-note - Used to add contextual text that is displayed above the select, on the right. Alternatively, you can use the `context-note` attribute.
     * @slot prefix - Used to prepend a presentational icon or similar element to the combobox.
     * @slot suffix - Used to append a presentational element — a chip marking the selected option's state, for
     *   instance — to the combobox, between the value and the clear and expand icons.
     * @slot clear-icon - An icon to use in lieu of the default clear icon.
     * @slot expand-icon - The icon to show when the control is expanded and collapsed. Rotates on open and close.
     * @slot help-text - Text that describes how to use the input. Alternatively, you can use the `help-text` attribute.
     *
     * @event zn-change - Emitted when the control's value changes.
     * @event zn-clear - Emitted when the control's value is cleared.
     * @event zn-input - Emitted when the control receives input.
     * @event zn-focus - Emitted when the control gains focus.
     * @event zn-blur - Emitted when the control loses focus.
     * @event zn-show - Emitted when the select's menu opens.
     * @event zn-after-show - Emitted after the select's menu opens and all animations are complete.
     * @event zn-hide - Emitted when the select's menu closes.
     * @event zn-after-hide - Emitted after the select's menu closes and all animations are complete.
     * @event zn-invalid - Emitted when the form control has been checked for validity and its constraints aren't satisfied.
     * @event zn-load - Emitted when options have been successfully loaded from the `src` URL.
     * @event zn-error - Emitted when loading options from the `src` URL fails.
     *
     * @csspart search-loading - The container shown while a remote search request is in flight.
     * @csspart max-results-indicator - The message shown when results are truncated by `max-results`.
     * @csspart form-control - The form control that wraps the label, input, and help text.
     * @csspart form-control-label - The label's wrapper.
     * @csspart form-control-input - The select's wrapper.
     * @csspart form-control-help-text - The help text's wrapper.
     * @csspart combobox - The container the wraps the prefix, combobox, clear icon, and expand button.
     * @csspart prefix - The container that wraps the prefix slot.
     * @csspart suffix - The container that wraps the suffix slot.
     * @csspart display-input - The element that displays the selected option's label, an `<input>` element.
     * @csspart listbox - The listbox container where options are slotted.
     * @csspart tags - The container that houses option tags when `multiselect` is used.
     * @csspart tag - The individual tags that represent each multiselect option.
     * @csspart tag__base - The tag's base part.
     * @csspart tag__content - The tag's content part.
     * @csspart tag__remove-button - The tag's remove button.
     * @csspart tag__remove-button__base - The tag's remove button base part.
     * @csspart clear-button - The clear button.
     * @csspart expand-icon - The container that wraps the expand icon.
     */
    export default class ZnSelect extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
            'zn-opt-group': typeof ZnOptGroup;
            'zn-option': typeof ZnOption;
            'zn-popup': typeof ZnPopup;
            'zn-tag': typeof ZnChip;
        };
        protected readonly formControlController: FormControlController;
        private readonly conditionalController;
        private readonly hasSlotController;
        private readonly localize;
        private typeToSelectString;
        private escapeSwallowed;
        private typeToSelectTimeout;
        private closeWatcher;
        popup: ZnPopup;
        combobox: HTMLSlotElement;
        displayInput: HTMLInputElement;
        valueInput: HTMLInputElement;
        listbox: HTMLSlotElement;
        tagsContainer: HTMLElement;
        prefixSlot: HTMLSlotElement;
        private hasFocus;
        displayLabel: string;
        currentOption: ZnOption;
        selectedOptions: ZnOption[];
        private valueHasChanged;
        private checkboxPrefix;
        /** How many tags fit on the closed select's single row; the rest fold into the "+n" chip. */
        private _fittingTags;
        private _fitRun;
        private readonly _resizeObserver;
        /** @internal - current search/filter text when search is enabled (lowercased for matching) */
        private _searchQuery;
        /** @internal - raw display value of the search input (preserves case for the input field). Reactive so the
         * free-text "Add" row re-renders on every keystroke, not just when the match/no-match state changes. */
        private _searchDisplayValue;
        /** @internal - whether the "no matching options" empty state is visible */
        private _noResultsVisible;
        /** @internal - whether the free-text "Add" row is the active keyboard-navigation target */
        private _addOptionActive;
        /** @internal */
        private _fetchedOptions;
        /** @internal */
        private _fetchLoading;
        /** @internal */
        private _fetchError;
        /** @internal */
        private _fetchAbortController;
        /** @internal - debounce timer for remote search */
        private _searchDebounceTimer;
        /** @internal - whether a remote search fetch is in progress (distinct from initial load) */
        private _searchLoading;
        /** @internal - the query string of the last successful remote search */
        private _lastRemoteQuery;
        /** @internal - whether the last remote result set was exhaustive (fewer than maxResults returned) */
        private _lastRemoteExhaustive;
        /** @internal - the unqueried option list, restored when the search query is cleared */
        private _baseRemoteOptions;
        /** @internal - total number of results before maxResults truncation (0 = not truncated) */
        private _totalResultCount;
        /**
         * @internal - tracks selected items by key/value during remote search so they survive
         * when search results replace the fetched options list.
         */
        private _selectedRemoteItems;
        /** The name of the select, submitted as a name/value pair with form data. */
        name: string;
        nonRemovable: boolean;
        private _value;
        get value(): string | string[];
        /**
         * The current value of the select, submitted as a name/value pair with form data. When `multiple` is enabled, the
         * value property will be an array. Values may contain spaces when using JSON array syntax in the attribute,
         * e.g. `value='["my value", "their value"]'`. Space-delimited strings are still supported for backward compatibility.
         */
        set value(val: string | string[]);
        /** The default value of the form control. Primarily used for resetting the form control. */
        defaultValue: string | string[];
        /** The select's size. */
        size: 'small' | 'medium' | 'large';
        /** Placeholder text to show as a hint when the select is empty. */
        placeholder: string;
        /**
         * Treats each option's value as a link: choosing one opens it, as clicking a link with the same href would. Set
         * `navigate-target` to give that link a `data-target`, such as `primary` for the console's main space.
         */
        navigate: boolean;
        /** The `data-target` of the link a `navigate` select opens. */
        navigateTarget: string;
        /** Allows more than one option to be selected. */
        multiple: boolean;
        /** Max number of options that can be selected when `multiple` is true. Set to 0 to allow unlimited selections. */
        maxOptions: number;
        /**
         * The maximum number of selected options to show when `multiple` is true. After the maximum, "+n" will be shown to
         * indicate the number of additional items that are selected. Set to 0 to remove the limit. While closed, tags that
         * don't fit on one row also fold into "+n".
         */
        maxOptionsVisible: number;
        /** Disables the select control. */
        disabled: boolean;
        /** Adds a clear button when the select is not empty. */
        clearable: boolean;
        /**
         * Indicates whether or not the select is open. You can toggle this attribute to show and hide the menu, or you can
         * use the `show()` and `hide()` methods and this attribute will reflect the select's open state.
         */
        open: boolean;
        /**
         * Enable this option to prevent the listbox from being clipped when the component is placed inside a container with
         * `overflow: auto|scroll`. Hoisting uses a fixed positioning strategy that works in many, but not all, scenarios.
         */
        hoist: boolean;
        /** Draws a pill-style select with rounded edges. */
        pill: boolean;
        /** Enables search/filter functionality. When enabled, the user can type into the select to filter the visible options. */
        search: boolean;
        /**
         * Allows the user to enter values that are not in the options list ("free text"). Implies the editable,
         * filtering input behavior of `search`. A typed value that doesn't match an existing option is committed
         * by pressing Enter, clicking the "Add" row, or blurring the field, and becomes a selected option — a tag
         * when `multiple` is enabled. The committed value is both the option's value and its label.
         */
        freeText: boolean;
        /** The select's label. If you need to display HTML, use the `label` slot instead. */
        label: string;
        /** Text that appears in a tooltip next to the label. If you need to display HTML in the tooltip, use the `label-tooltip` slot instead. */
        labelTooltip: string;
        /** Text that appears above the input, on the right, to add additional context. If you need to display HTML in this text, use the `context-note` slot instead. */
        contextNote: string;
        /**
         * The preferred placement of the selects menu. Note that the actual placement may vary as needed to keep the listbox
         * inside the viewport.
         */
        placement: 'top' | 'bottom';
        /** The select's help text. If you need to display HTML, use the `help-text` slot instead. */
        helpText: string;
        /**
         * By default, form controls are associated with the nearest containing `<form>` element. This attribute allows you
         * to place the form control outside a form and associate it with the form that has this `id`. The form must be in
         * the same document or shadow root for this to work.
         */
        form: string;
        /** The select's required attribute. */
        required: boolean;
        /** Short text shown next to the label, styled like the help text, e.g. `optional`. */
        labelNote: string;
        cacheKey: string;
        triggerSubmit: boolean;
        /**
         * A function that customizes the tags to be rendered when multiple=true. The first argument is the option, the second
         * is the current tag's index.  The function should return either a Lit TemplateResult or a string containing trusted HTML of the symbol to render at
         * the specified value.
         */
        getTag: (option: ZnOption, index: number) => TemplateResult | string | HTMLElement;
        /** Automatically select the first option if no value is set. */
        selectFirst: boolean;
        distinct: string;
        conditional: string;
        /**
         * Ids or names of controls that must have a value before this one becomes
         * usable, comma separated. The control stays disabled until every one of them
         * is filled, and is disabled again if any is cleared.
         */
        requires: string;
        /**
         * The URL to fetch options from. When set, the component fetches JSON from this URL and renders the results as
         * options. The expected format is an array of objects with `key` and `value` properties:
         * `[{"key": "us", "value": "United States"}, ...]`
         * When not set, the component works exactly as before using slotted `<zn-option>` elements.
         */
        dataUri: string;
        /**
         * Context data to send as a header when fetching options from the URL specified by the `src` property.
         */
        contextData: string;
        /**
         * The maximum number of options to display from a remote fetch response. Set to 0 for unlimited.
         * Only applies when fetching from `data-uri`.
         */
        maxResults: number;
        /**
         * Debounce delay in milliseconds for remote search requests. The component waits this long after the user
         * stops typing before sending a request.
         */
        searchDebounce: number;
        /**
         * The query parameter name appended to the `data-uri` URL for remote search requests.
         * Defaults to `"q"`, e.g. `/api/items?q=search+term`. Set to a custom value like `"search"` or `"filter"` to match your API.
         */
        searchParam: string;
        /**
         * When set alongside `search` and `data-uri`, the component will not fetch options on initial load.
         * Options are only fetched when the user starts typing a search query.
         */
        searchOnly: boolean;
        /** Gets the validity state object */
        get validity(): ValidityState;
        /** Gets the validation message */
        get validationMessage(): string;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private handleNavigate;
        private updateHasCheckboxPrefix;
        private addOpenListeners;
        private removeOpenListeners;
        private handleFocus;
        private handleBlur;
        private handleDocumentFocusIn;
        private handleDocumentKeyDown;
        private handleDocumentMouseDown;
        private handleLabelClick;
        private handleComboboxMouseDown;
        private handleComboboxKeyDown;
        private handleClearClick;
        private handleClearMouseDown;
        /** Whether the component is in remote-search mode (search + dataUri both set) */
        private get _isRemoteSearch();
        /** Whether the display input is editable and filters options (search or free-text). */
        private get _isTypeable();
        /** Handles text input on the display input for search/filter mode */
        private handleSearchInput;
        /** Swaps narrowed search results back to the unqueried list (empty in search-only mode). */
        private _restoreBaseRemoteOptions;
        /** Filters visible options based on the current search query */
        private filterOptions;
        /**
         * Nothing for the user to pick: either the option list is empty or every option is filtered out.
         * The search paths track this themselves, so this covers opening a dropdown with no query.
         */
        private updateEmptyState;
        private get emptyStateText();
        /** Clears the search query and shows all options */
        private clearSearch;
        /** Cancels a pending or in-flight remote search, so a stale response can't overwrite newer results. */
        private _cancelRemoteSearch;
        private updateOptGroupSeparators;
        /**
         * Commits the current typed text as a selected value when `free-text` is enabled. A selected `<zn-option>`
         * (value = label = trimmed text) is created in the light DOM so the value flows through the existing
         * tag/value/selection machinery and appears as a deselectable row in the listbox. Returns `true` when
         * something was committed, `false` when there was nothing to commit.
         */
        private commitFreeText;
        /**
         * The trimmed pending text to offer as a free-text "Add" row, or `null` when no Add row should be shown
         * (free-text disabled, dropdown closed, input empty, or the text exactly matches an existing option).
         */
        private get _freeTextAddValue();
        /** Commits the typed value when the "Add" row is pressed, keeping focus on the input. */
        private handleAddOptionMouseDown;
        /**
         * In free-text mode, creates a hidden `<zn-option>` for any value that has no matching option, so values
         * set via the `value`/`defaultValue` attribute (e.g. previously-saved custom entries) render as tags or
         * the display value on load. No-op when free-text is disabled.
         */
        private _materialiseFreeTextValues;
        /**
         * Creates a free-text-marked `<zn-option>` in the light DOM (value = label) and returns it. The option is
         * a normal, visible, selectable row so the user can deselect a custom value from the dropdown like any
         * other option; the `data-free-text` marker lets us drop it from the DOM once it's no longer selected.
         */
        private _createFreeTextOption;
        private handleOptionClick;
        private handleDefaultSlotChange;
        private handleTagRemoveKeyDown;
        private handleTagRemove;
        private getAllOptions;
        private getAllOptGroups;
        private getVisibleOptions;
        getFirstOption(): ZnOption | null;
        private setCurrentOption;
        private setSelectedOptions;
        private toggleOptionSelection;
        private selectionChanged;
        protected get tags(): TemplateResult<1>[];
        /**
         * Renders hidden <zn-option> elements for items that are currently selected but not present in
         * the latest `_fetchedOptions` (e.g. because a remote search narrowed the results). This keeps
         * them in the DOM so `handleDefaultSlotChange` can find and re-select them.
         */
        private _renderSelectedRemoteItems;
        private handleInvalid;
        protected updated(_changedProperties: PropertyValues): void;
        /** Shows every tag, then drops one at a time until the closed row no longer overflows. */
        private fitTags;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        handleDisabledChange(): void;
        handleSrcChange(): void;
        private _handleFetchError;
        /** Builds the localStorage cache key for a given search query */
        private _buildCacheKey;
        /** Reads cached results from localStorage */
        private _readCache;
        /** Writes results to localStorage cache */
        private _writeCache;
        /**
         * Parses raw JSON data into the internal fetched-options format.
         * Applies `maxResults` limiting to flat option arrays.
         */
        private _parseOptions;
        /** Fetches options from the URL specified by the `data-uri` property. Optionally appends a search query. */
        fetchOptions(searchQuery?: string): Promise<void>;
        attributeChangedCallback(name: string, oldVal: string | null, newVal: string | null): void;
        handleValueChange(): void;
        handleOpenChange(): Promise<void>;
        /** Shows the listbox. */
        show(): Promise<void>;
        /** Hides the listbox. */
        hide(): Promise<void>;
        /** Checks for validity but does not show a validation message. Returns `true` when valid and `false` when invalid. */
        checkValidity(): boolean;
        /** Gets the associated form, if one exists. */
        getForm(): HTMLFormElement | null;
        /** Checks for validity and shows the browser's validation message if the control is invalid. */
        reportValidity(): boolean;
        /** Sets a custom validation message. Pass an empty string to restore validity. */
        setCustomValidity(message: string): void;
        /** Sets focus on the control. */
        focus(options?: FocusOptions): void;
        /** Removes focus from the control. */
        blur(): void;
        private updateDependencies;
        private updateDependencyState;
        private toggleDisabled;
        private _expandIcon?;
        private expandIcon;
        render(): TemplateResult<1>;
    }
}
declare module "components/select/index" {
    import ZnSelect from "components/select/select.component";
    export * from "components/select/select.component";
    export default ZnSelect;
    global {
        interface HTMLElementTagNameMap {
            'zn-select': ZnSelect;
        }
    }
}
declare module "events/zn-change" {
    export type ZnChangeEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-change': ZnChangeEvent;
        }
    }
}
declare module "components/datepicker/datepicker.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnIcon from "components/icon/index";
    import ZnTooltip from "components/tooltip/index";
    import type { ZincFormControl } from "internal/zinc-element";
    /**
     * @summary A date picker component with calendar popup and input validation.
     * @documentation https://zinc.style/components/datepicker
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     * @dependency zn-tooltip
     *
     * @event zn-change - Emitted when the date value changes.
     * @event zn-input - Emitted when the input value changes.
     * @event zn-blur - Emitted when the input loses focus.
     * @event zn-focus - Emitted when the input gains focus.
     *
     * @slot label - The datepicker's label. Alternatively, you can use the `label` attribute.
     * @slot label-tooltip - Tooltip content for the label. Alternatively, you can use the `label-tooltip` attribute.
     * @slot context-note - Additional context text displayed above the input. Alternatively, you can use the `context-note` attribute.
     * @slot help-text - Help text displayed below the input. Alternatively, you can use the `help-text` attribute.
     * @slot prefix - Content to display before the input (in addition to the default calendar icon).
     * @slot suffix - Content to display after the input.
     *
     * @csspart base - The component's base wrapper.
     * @csspart form-control - The form control wrapper.
     * @csspart form-control-label - The label element.
     * @csspart form-control-input - The input wrapper.
     * @csspart form-control-help-text - The help text element.
     *
     * @property format - Date format using AirDatepicker tokens. Default: 'dd/MM/yyyy'
     *   Supported formats:
     *   - dd/MM/yyyy (31/12/2024) - Default
     *   - MM/dd/yyyy (12/31/2024)
     *   - yyyy-MM-dd (2024-12-31)
     *   - dd-MM-yyyy (31-12-2024)
     *   - yyyy/MM/dd (2024/12/31)
     *
     * @cssproperty --zn-input-* - Inherited input component CSS custom properties.
     * @cssproperty --zn-datepicker-inline-border-color - Border colour of the calendar in `inline` mode.
     */
    export default class ZnDatepicker extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
            'zn-tooltip': typeof ZnTooltip;
        };
        private readonly formControlController;
        private readonly hasSlotController;
        input: HTMLInputElement;
        private hasFocus;
        private escapeSwallowed;
        private typedSinceChange;
        title: string;
        /** The name of the input, submitted as a name/value pair with form data. */
        name: string;
        /** The current value of the input, submitted as a name/value pair with form data. */
        value: any;
        /** The default value of the form control. Primarily used for resetting the form control. */
        defaultValue: string;
        /** The inputs size **/
        size: 'small' | 'medium' | 'large';
        /** The inputs label. If you need to display HTML, use the `label` slot. **/
        label: string;
        /** Text that appears in a tooltip next to the label. If you need to display HTML in the tooltip, use the
         * `label-tooltip` slot.
         * **/
        labelTooltip: string;
        /**
         * Text that appears above the input, on the right, to add additional context. If you need to display HTML
         * in this text, use the `context-note` slot instead
         */
        contextNote: string;
        /** The input's help text. If you need to display HTML, use the `help-text` slot instead. **/
        helpText: string;
        /** Disables the input **/
        disabled: boolean;
        /** Placeholder text to show as a hint when the input is empty. */
        placeholder: string;
        /** Makes the input read-only **/
        readonly: boolean;
        /**
         * By default, form-controls are associated with the nearest containing `<form>` element. This attribute allows you
         * to place the form control outside a form and associate it with the form that has this `id`. The form must be
         * in the same document or shadow root for this to work.
         */
        form: string;
        flush: boolean;
        /** Renders the calendar in place instead of a popup, hiding the text input. */
        inline: boolean;
        /** Makes the input a required field. */
        required: boolean;
        /** Short text shown next to the label, styled like the help text, e.g. `optional`. */
        labelNote: string;
        /** Adds a clear button to the calendar for removing a selected date. **/
        clearable: boolean;
        /** Makes the input a range picker. **/
        range: boolean;
        /** Disallows selecting past dates. **/
        disablePastDates: boolean;
        /** Minimum date that can be selected. Overrides disable-past-dates if both are set. Accepts Date object or date string. **/
        minDate?: string | Date;
        /** Maximum date that can be selected. Accepts Date object or date string. **/
        maxDate?: string | Date;
        /**
         * Date format for display and input. Uses AirDatepicker format tokens.
         *
         * Common formats:
         * - 'dd/MM/yyyy' (31/12/2024) - Default, European style
         * - 'MM/dd/yyyy' (12/31/2024) - US style
         * - 'yyyy-MM-dd' (2024-12-31) - ISO style
         * - 'dd-MM-yyyy' (31-12-2024) - Alternative European
         * - 'yyyy/MM/dd' (2024/12/31) - Alternative ISO
         *
         * Format tokens:
         * - dd: Day with leading zero (01-31)
         * - MM: Month with leading zero (01-12)
         * - yyyy: Full year (2024)
         */
        format: string;
        /** Display time selector. **/
        timePicker?: boolean;
        /** Display only time selector, without date. **/
        onlyTimepicker?: boolean;
        /**
         * Time format for display and input selector. Uses AirDatepicker format tokens.
         * Default : hh:mm AA
         *
         * Possible symbols:
         * h — hours in 12-hour mode
         * hh — hours in 12-hour mode with leading zero
         * H — hours in 24-hour mode
         * HH — hours in 24-hour mode with leading zero
         * m — minutes
         * mm — minutes with leading zero
         * aa — day period lower case
         * AA — day period upper case
         */
        timeFormat?: string;
        /** The minutes the time selector moves by. */
        minutesStep: number;
        /**
         * Overrides where the calendar popup is mounted. By default it renders at the document level
         * (or inside the containing dialog/popover) so it can't be clipped by ancestor shadow roots
         * or overflow containers — you rarely need to set this.
         */
        container?: string | HTMLElement;
        private _instance;
        get timestamp(): number;
        /** Gets the validity state object */
        get validity(): ValidityState;
        /** Gets the validation message */
        get validationMessage(): string;
        handleDisabledChange(): void;
        handleValueChange(): Promise<void>;
        handleDatepickerOptionsChange(): void;
        /** Sets focus on the input. */
        focus(options?: FocusOptions): void;
        /** Removes focus from the input. */
        blur(): void;
        /** Selects all the text in the input. */
        select(): void;
        /** Checks the validity but does not show a validation message. Returns `true` when valid and `false` when invalid. */
        checkValidity(): boolean;
        /** Gets the associated form, if one exists. */
        getForm(): HTMLFormElement | null;
        /** Checks for validity and shows the browser's validation message if the control is invalid. */
        reportValidity(): boolean;
        /** Sets a custom validation message. Pass an empty string to restore validity. */
        setCustomValidity(message: string): void;
        init(): void;
        /**
         * Resolves where the calendar should be mounted. By default AirDatepicker mounts it in a global
         * container on `document.body`, so ancestor shadow roots and overflow containers can't clip it.
         * However, when the datepicker is inside a top-layer element (a modal `<dialog>` or a popover),
         * a document-level calendar would render behind it and be inert, and inside a `role="dialog"`
         * panel a click on it would count as outside the panel and close it, so we mount inside that element.
         */
        private getCalendarContainer;
        private adoptCalendarStyles;
        /** Finds the closest `<dialog>`, popover or `role="dialog"` ancestor, crossing shadow DOM boundaries. */
        private findTopLayerAncestor;
        private handleInput;
        private handleChange;
        private handleInvalid;
        private handleKeyDown;
        private handlePaste;
        private hideCalendarKeepingFocus;
        private handleInputClick;
        private handleIconMouseDown;
        private handleIconClick;
        private handleBlur;
        private parseDate;
        /** Sets a time such as `09:30`, `9:30 pm` or `21:30` on the date, or null when it isn't one. */
        private withTime;
        private parseDateString;
        private isDateInRange;
        private clearInvalidDate;
        private getFormatSeparator;
        private escapeRegex;
        private normalizeDate;
        private autoFormatDate;
        updated(_changedProperties: PropertyValues): void;
        firstUpdated(): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/datepicker/index" {
    import ZnDatepicker from "components/datepicker/datepicker.component";
    export * from "components/datepicker/datepicker.component";
    export default ZnDatepicker;
    global {
        interface HTMLElementTagNameMap {
            'zn-datepicker': ZnDatepicker;
        }
    }
}
declare module "components/query-builder/query-builder.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    import ZnInput from "components/input/index";
    import ZnOption from "components/option/index";
    import ZnSelect from "components/select/index";
    import type { ZincFormControl } from "internal/zinc-element";
    export type QueryBuilderData = QueryBuilderItem[];
    export interface QueryBuilderItem {
        id: string;
        name: string;
        type?: QueryBuilderType;
        options?: QueryBuilderOptions;
        operators: QueryBuilderOperators[];
        dateSubmitFormat?: QueryBuilderDateSubmitFormat;
        maxOptionsVisible?: string;
    }
    /**
     * Controls how `date` and `dateTime` filter values are serialized when the
     * query is submitted.
     *
     * - `'iso'` — RFC 3339 / ISO 8601 (e.g. `2026-06-09T16:05:00Z`).
     * - `'timestamp'` — Unix timestamp in seconds since epoch.
     * - `'legacy'` — whatever format the current system emits. Kept so existing
     *                   backends keep working while consumers migrate to one of the
     *                   formats above. - DEFAULT
     */
    export type QueryBuilderDateSubmitFormat = 'iso' | 'timestamp' | 'legacy';
    export type QueryBuilderType = 'bool' | 'boolean' | 'date' | 'dateTime' | 'number';
    export interface QueryBuilderOptions {
        [key: string | number]: string | number;
    }
    export enum QueryBuilderOperators {
        Eq = "eq",
        Neq = "neq",
        Eqi = "eqi",
        Neqi = "neqi",
        Before = "before",
        After = "after",
        In = "in",
        Nin = "nin",
        MatchPhrasePre = "matchphrasepre",
        NMatchPhrasePre = "nmatchphrasepre",
        MatchPhrase = "matchphrase",
        NMatchPhrase = "nmatchphrase",
        Match = "match",
        NMatch = "nmatch",
        Contains = "contains",
        DoesNotContain = "doesnotcontain",
        DnContain = "dncontain",
        Starts = "starts",
        NStarts = "nstarts",
        Ends = "ends",
        NEnds = "nends",
        Wild = "wild",
        NWild = "nwild",
        Like = "like",
        NLike = "nlike",
        LikeIn = "likein",
        NLikeIn = "nlikein",
        Fuzzy = "fuzzy",
        NFuzzy = "nfuzzy",
        Gte = "gte",
        Gt = "gt",
        Lt = "lt",
        Lte = "lte"
    }
    export const operatorText: {
        [key in QueryBuilderOperators]: string;
    };
    export interface QueryBuilderRule {
        key: string;
        comparator: string;
        value: string | string[];
    }
    export interface CreatedRule {
        id: string;
        name: string;
        operator: string;
        value: string;
    }
    /**
     * @summary Query builders let users build a list of filter rules from a set of fields and operators.
     * @documentation https://zinc.style/components/query-builder
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-button
     * @dependency zn-input
     * @dependency zn-option
     * @dependency zn-select
     *
     *
     *
     */
    export default class ZnQueryBuilder extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-button': typeof ZnButton;
            'zn-input': typeof ZnInput;
            'zn-option': typeof ZnOption;
            'zn-select': typeof ZnSelect;
        };
        private _selectedRules;
        private _formController;
        private _previousOperator;
        container: HTMLDivElement;
        addRule: ZnSelect;
        input: HTMLInputElement;
        filters: QueryBuilderData;
        dropdown: boolean;
        name: string;
        value: PropertyKey;
        showValues: string[];
        /** Rules to start with, in the shape the builder submits. */
        rules: QueryBuilderRule[];
        /** Allows a filter to be added more than once, e.g. for a date range. */
        repeatable: boolean;
        private get _usedFilterIds();
        get validationMessage(): string;
        get validity(): ValidityState;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        render(): import("lit-html").TemplateResult<1>;
        private _handleChange;
        private _addRule;
        private _createInput;
        private _inputValue;
        /** Reverses _updateDateValue, so a submitted date value can be shown again. */
        private _submittedDate;
        private _changeValueInput;
        private _createBooleanInput;
        private _createNumberInput;
        private _createDateInput;
        private _createSelectInput;
        private _createDefaultInput;
        private _updateOperatorValue;
        private _updateDateValue;
        private _updateValue;
        private updateInValue;
        private _changeRule;
        private _getRulePosition;
        private _removeRule;
        clear(): void;
        reset(): void;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(message: string): void;
    }
}
declare module "components/query-builder/index" {
    import ZnQueryBuilder from "components/query-builder/query-builder.component";
    export * from "components/query-builder/query-builder.component";
    export default ZnQueryBuilder;
    global {
        interface HTMLElementTagNameMap {
            'zn-query-builder': ZnQueryBuilder;
        }
    }
}
declare module "components/data-table-filter/data-table-filter.component" {
    import { type CSSResultGroup, nothing, type PropertyValues } from 'lit';
    import { type QueryBuilderItem } from "components/query-builder/index";
    import ZincElement, { type ZincFormControl } from "internal/zinc-element";
    import ZnButton from "components/button/index";
    import ZnIcon from "components/icon/index";
    import ZnInput from "components/input/index";
    import ZnOptGroup from "components/opt-group/index";
    import ZnOption from "components/option/index";
    import ZnSelect from "components/select/index";
    /** A field offered by the filter: a zn-query-builder filter whose operators may be left out. */
    export type FilterField = Omit<QueryBuilderItem, 'operators'> & {
        operators?: QueryBuilderItem['operators'] | string[];
    };
    export const FILTER_OPERATOR_LABELS: Record<string, string>;
    /**
     * @summary The filter for data tables: a funnel that opens a field / operator / value builder, and chips for the
     * rules that apply.
     * @documentation https://zinc.style/components/data-table-filter
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-button
     * @dependency zn-icon
     * @dependency zn-input
     * @dependency zn-opt-group
     * @dependency zn-option
     * @dependency zn-select
     *
     * @event zn-filter-change - Emitted when the applied rules change. Read the encoded query off `value`.
     * @event zn-clear - Emitted when `clear()` removes every rule.
     */
    export default class ZnDataTableFilter extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-button': typeof ZnButton;
            'zn-icon': typeof ZnIcon;
            'zn-input': typeof ZnInput;
            'zn-opt-group': typeof ZnOptGroup;
            'zn-option': typeof ZnOption;
            'zn-select': typeof ZnSelect;
        };
        private _formController;
        private readonly _popover;
        private _mirrors;
        private _emitted?;
        filters: FilterField[];
        name: string;
        value: string;
        /** Fields to offer an empty rule for when the builder opens with nothing applied. */
        defaultFilters: string;
        /** Typeahead values per field. `zn-data-table` fills this from the rows it has loaded. */
        suggestions: Record<string, string[]>;
        /**
         * Another filter to show the chips of. This element then renders only that filter's chips, and that filter stops
         * rendering its own, so a table can keep the funnel in its header and the chips under it.
         */
        source: ZnDataTableFilter | null;
        private _rules;
        private _typing;
        private _fieldSearch;
        get validationMessage(): string;
        get validity(): ValidityState;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(): void;
        /** Number of rules that apply. */
        get activeCount(): number;
        /** Opens the filter builder. */
        show(): void;
        /** Closes the filter builder. */
        hide(): void;
        /** Removes every rule. */
        clear(): void;
        protected firstUpdated(changed: PropertyValues): void;
        protected willUpdate(changed: PropertyValues): void;
        protected updated(changed: PropertyValues): void;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private mirror;
        private unmirror;
        private readValue;
        /** The complete rules in `value`, which the builder's edits only reach once they are applied. */
        private committed;
        private decoded;
        private ruleFrom;
        private field;
        private operators;
        private operatorLabel;
        private optionsFor;
        private isMultiple;
        private isDate;
        private humanize;
        private isComplete;
        private values;
        private ruleText;
        private setLocal;
        private setRules;
        private updateRule;
        private dateChange;
        private serializeDate;
        private parseDate;
        private dateInputValue;
        private suggestionsFor;
        private applySuggestion;
        private keepFocus;
        private toggle;
        private apply;
        private discard;
        private renderToggle;
        private renderPopover;
        private renderRule;
        private renderValue;
        private renderSuggestions;
        private renderChips;
        render(): import("lit-html").TemplateResult<1> | typeof nothing;
    }
}
declare module "components/data-table-filter/index" {
    import ZnDataTableFilter from "components/data-table-filter/data-table-filter.component";
    export * from "components/data-table-filter/data-table-filter.component";
    export default ZnDataTableFilter;
    global {
        interface HTMLElementTagNameMap {
            'zn-data-table-filter': ZnDataTableFilter;
        }
    }
}
declare module "components/data-select/providers/country-data-provider" {
    import type { DataProviderOption, LocalDataProvider } from "components/data-select/providers/provider";
    export const countryDataProvider: LocalDataProvider<DataProviderOption>;
}
declare module "components/data-select/providers/currency-data-provider" {
    import type { DataProviderOption, LocalDataProvider } from "components/data-select/providers/provider";
    export const currencyDataProvider: (allowCommon?: boolean) => LocalDataProvider<DataProviderOption>;
}
declare module "components/data-select/providers/color-data-provider" {
    import type { DataProviderOption, LocalDataProvider } from "components/data-select/providers/provider";
    export const colors: string[];
    export const colorDataProvider: LocalDataProvider<DataProviderOption>;
}
declare module "components/data-select/providers/country-code-data-provider" {
    import type { DataProviderOption, LocalDataProvider } from "components/data-select/providers/provider";
    export const countryDialPrefixDataProvider: LocalDataProvider<DataProviderOption>;
}
declare module "components/data-select/providers/us-state-data-provider" {
    import type { DataProviderOption, LocalDataProvider } from "components/data-select/providers/provider";
    export const usStateDataProvider: LocalDataProvider<DataProviderOption>;
}
declare module "components/data-select/providers/provider" {
    import type { HTMLTemplateResult } from "lit";
    /**
     * Providers are what the data select component uses to get data. They are
     * responsible for defining the data.
     */
    export interface LocalDataProvider<T> {
        getName: string;
        getData: T[];
    }
    export interface RemoteDataProvider<T> {
        getName: string;
        getData: () => Promise<T[]>;
    }
    export interface DataProviderOption {
        key: string;
        value: string;
        prefix?: string | HTMLTemplateResult;
    }
    export const emptyDataProvider: LocalDataProvider<DataProviderOption>;
    export * from "components/data-select/providers/country-data-provider";
    export * from "components/data-select/providers/currency-data-provider";
    export * from "components/data-select/providers/color-data-provider";
    export * from "components/data-select/providers/country-code-data-provider";
    export * from "components/data-select/providers/us-state-data-provider";
}
declare module "components/data-select/data-select.component" {
    import { type DataProviderOption, type LocalDataProvider } from "components/data-select/providers/provider";
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import { FormControlController } from "internal/form";
    import ZincElement from "internal/zinc-element";
    import ZnOption from "components/option/index";
    import ZnSelect from "components/select/index";
    import type { ZincFormControl } from "internal/zinc-element";
    /**
     * @summary A select component with built-in data providers for common options like colors, currencies, and countries.
     * @documentation https://zinc.style/components/data-select
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-select
     * @dependency zn-option
     *
     * @event zn-input - Emitted when the select's value changes.
     * @event zn-clear - Emitted when the clear button is activated.
     * @event blur - Emitted when the select loses focus.
     *
     * @slot label - The select's label. Alternatively, you can use the `label` attribute.
     * @slot label-tooltip - Used to add text that is displayed in a tooltip next to the label. Alternatively, you can use the `label-tooltip` attribute.
     * @slot context-note - Used to add contextual text that is displayed above the select, on the right. Alternatively, you can use the `context-note` attribute.
     * @slot help-text - Text that describes how to use the select. Alternatively, you can use the `help-text` attribute.
     *
     * @csspart combobox - The container that wraps the prefix, combobox, clear icon, and expand button (forwarded from zn-select).
     * @csspart expand-icon - The container that wraps the expand icon (forwarded from zn-select).
     * @csspart form-control-help-text - The help text's wrapper (forwarded from zn-select).
     * @csspart form-control-input - The select's wrapper (forwarded from zn-select).
     * @csspart display-input - The element that displays the selected option's label (forwarded from zn-select).
     */
    export default class ZnDataSelect extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-select': typeof ZnSelect;
            'zn-option': typeof ZnOption;
        };
        select: ZnSelect;
        /** The name of the select. Used for form submission. */
        name: string;
        /** The value of the select. Used for form submission. When `multiple` is enabled, this is an array of strings. */
        value: string | string[];
        /** The default value of the form control. Primarily used for resetting the form control. */
        defaultValue: string | string[];
        /** The provider of the select. */
        provider: 'color' | 'currency' | 'country' | 'phone' | 'us-state';
        /** The position of the icon. */
        iconPosition: 'start' | 'end' | 'none';
        /** An array of keys to use for filtering the options in the selected provider. */
        filter: string[];
        /** The selects size. */
        size: 'small' | 'medium' | 'large';
        /** Should we show the clear button */
        clearable: boolean;
        /** Include an "All" option at the top. */
        allowAll: boolean;
        /** Include a "Common" option that selects multiple common currencies. */
        allowCommon: boolean;
        /** The selects label. If you need to display HTML, use the `label` slot instead. */
        label: string;
        /** Text that appears in a tooltip next to the label. If you need to display HTML in the tooltip, use the `label-tooltip` slot instead. */
        labelTooltip: string;
        /** Text that appears above the input, on the right, to add additional context. If you need to display HTML in this text, use the `context-note` slot instead. */
        contextNote: string;
        /**
         * The preferred placement of the selects menu. Note that the actual placement may vary as needed to keep the listbox
         * inside the viewport.
         */
        placement: 'top' | 'bottom';
        /** The selects help text. If you need to display HTML, use the `help-text` slot instead. */
        helpText: string;
        /** The selects required attribute. */
        required: boolean;
        /** Disables the select. */
        disabled: boolean;
        iconOnly: boolean;
        multiple: boolean;
        selectFirst: boolean;
        distinct: string;
        conditional: string;
        /**
         * Ids or names of controls that must have a value before this one becomes
         * usable, comma separated. Forwarded to the underlying select.
         */
        requires: string;
        protected readonly formControlController: FormControlController;
        private readonly selectObserver;
        get validationMessage(): string;
        get validity(): ValidityState;
        constructor();
        connectedCallback(): void;
        disconnectedCallback(): void;
        protected firstUpdated(_changedProperties: PropertyValues): Promise<void>;
        protected updated(_changedProperties: PropertyValues): Promise<void>;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(message: string): void;
        closeOnTab: (e: KeyboardEvent) => void;
        handleValueChange(): Promise<void>;
        handleInput: (e: Event) => void;
        handleClear: () => void;
        getLocalProvider(name: string): LocalDataProvider<DataProviderOption>;
        blur: () => void;
        protected render(): import("lit-html").TemplateResult<1>;
        private _updatePrefix;
        private _updateIconEmptyState;
        private getPlaceholder;
        private _observeSelectDisabled;
        private _syncDisabledState;
        private _normalizeValue;
    }
}
declare module "components/data-select/index" {
    import ZnDataSelect from "components/data-select/data-select.component";
    export * from "components/data-select/data-select.component";
    export default ZnDataSelect;
    global {
        interface HTMLElementTagNameMap {
            'zn-data-select': ZnDataSelect;
        }
    }
}
declare module "components/data-table-search/data-table-search.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement, { type ZincFormControl } from "internal/zinc-element";
    import ZnInput from "components/input/index";
    import ZnTooltip from "components/tooltip/index";
    /**
     * @summary A search component for data tables.
     * @documentation https://zinc.style/components/data-table-search
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-input
     * @dependency zn-tooltip
     *
     * @event zn-search-change - Emitted when the search value changes (debounced).
     *
     * @slot - The default slot for additional form inputs.
     *
     * @property {string} name - The name of the search input field (default: "search").
     * @property {string} value - The current search value.
     * @property {string} placeholder - The placeholder text for the search input (default: "Search...").
     * @property {string} helpText - Help text, shown from an information icon inside the search input.
     * @property {string} searchUri - Optional URI to use for search operations.
     * @property {number} debounceDelay - The delay in milliseconds before triggering a search (default: 350).
     */
    export default class ZnDataTableSearch extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-input': typeof ZnInput;
            'zn-tooltip': typeof ZnTooltip;
        };
        private _formController;
        private _searchTimeout?;
        name: string;
        value: string;
        placeholder: string;
        helpText: string;
        searchUri: string | undefined;
        debounceDelay: number;
        get validationMessage(): string;
        get validity(): ValidityState;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(): void;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        /**
         * Collects form data from slotted input elements
         */
        getFormData(): Record<string, any>;
        handleInput: (e: Event) => void;
        handleClear: () => void;
        disconnectedCallback(): void;
        /**
         * Emit the search change event with form data
         */
        private emitSearchChange;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/data-table-search/index" {
    import ZnDataTableSearch from "components/data-table-search/data-table-search.component";
    export * from "components/data-table-search/data-table-search.component";
    export default ZnDataTableSearch;
    global {
        interface HTMLElementTagNameMap {
            'zn-data-table-search': ZnDataTableSearch;
        }
    }
}
declare module "components/empty-state/empty-state.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Empty states explain that there is nothing to show and what users can do next.
     * @documentation https://zinc.style/components/empty-state
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     */
    export default class ZnEmptyState extends ZincElement {
        static styles: CSSResultGroup;
        icon: string;
        caption: string;
        description: string;
        type: 'error' | 'info' | 'primary' | '';
        padded: boolean;
        /** Draws the icon small inside a tinted, rounded tile rather than as a large glyph. */
        tile: boolean;
        private readonly hasSlotController;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/empty-state/index" {
    import ZnEmptyState from "components/empty-state/empty-state.component";
    export * from "components/empty-state/empty-state.component";
    export default ZnEmptyState;
    global {
        interface HTMLElementTagNameMap {
            'zn-empty-state': ZnEmptyState;
        }
    }
}
declare module "components/hover-container/hover-container.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import type Popup from "components/popup/index";
    /**
     * @summary The HoverContainer component is used to display additional information when a user hovers over or clicks
     * on an element.
     *
     * @documentation https://zinc.style/components/hover-container
     * @status experimental
     * @since 1.0
     *
     * @event zn-show - Emitted when the hover-container is shown.
     * @event zn-after-show - Emitted after the hover-container is shown.
     * @event zn-hide - Emitted when the hover-container is hidden.
     * @event zn-after-hide - Emitted after the hover-container is hidden.
     *
     * @slot - The content of the hover-container
     * @slot anchor - The anchor the hover-container is attached to.
     */
    export default class ZnHoverContainer extends ZincElement {
        static styles: CSSResultGroup;
        private hoverTimeout;
        private closeWatcher;
        defaultSlot: HTMLSlotElement;
        body: HTMLElement;
        popup: Popup;
        content: string;
        placement: 'top' | 'top-start' | 'top-end' | 'right' | 'right-start' | 'right-end' | 'bottom' | 'bottom-start' | 'bottom-end' | 'left' | 'left-start' | 'left-end';
        disabled: boolean;
        distance: number;
        open: boolean;
        skidding: number;
        trigger: string;
        hoist: boolean;
        constructor();
        disconnectedCallback(): void;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        private hasTrigger;
        private handleBlur;
        private handleClick;
        private handleFocus;
        private handleDocumentKeyDown;
        private handleMouseOver;
        private handleMouseOut;
        handleOpenChange(): void;
        handleOptionsChange(): Promise<void>;
        handleDisabledChange(): void;
        show(): Promise<void>;
        hide(): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/hover-container/index" {
    import ZnHoverContainer from "components/hover-container/hover-container.component";
    export * from "components/hover-container/hover-container.component";
    export default ZnHoverContainer;
    global {
        interface HTMLElementTagNameMap {
            'zn-hover-container': ZnHoverContainer;
        }
    }
}
declare module "components/panel/panel.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import { OverlayScrollbarController } from "internal/overlay-scrollbar";
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Panels are versatile containers that provide structure for organizing content with optional headers and footers.
     * @documentation https://zinc.style/components/panel
     * @status experimental
     * @since 1.0
     *
     * @slot - The panel's main content.
     * @slot actions - Actions displayed in the panel header (buttons, chips, etc).
     * @slot footer - Content displayed in the panel footer.
     *
     * @csspart header - The header region, when a caption or actions are given.
     * @csspart header-content - The padded row inside the header, forwarded from zn-header.
     * @csspart header-left - The caption and description, forwarded from zn-header.
     * @csspart footer - The footer region, when the footer slot is filled.
     *
     * @cssproperty --zn-panel-basis - The flex-basis of the panel. Can be set using the basis-px attribute.
     * @cssproperty --zn-panel-header-padding - Padding around the header row. Defaults to `--zn-base-gap`.
     * @cssproperty --zn-panel-footer-padding - Padding around the footer row.
     * @cssproperty --zn-panel-padding - Padding around the body. Defaults to `--zn-base-gap`.
     * @cssproperty --zn-panel-shadow - Resting shadow. Defaults to none.
     */
    export default class ZnPanel extends ZincElement {
        static styles: CSSResultGroup;
        private readonly hasSlotController;
        protected readonly overlayScrollbar: OverlayScrollbarController;
        basis: number;
        caption: string;
        /** Help text under the caption, in the panel's header. */
        description: string;
        /** Sets the description beside the caption rather than under it. */
        inlineDescription: boolean;
        icon: string;
        tabbed: boolean;
        headerBorderless: boolean;
        cosmic: boolean;
        flush: boolean;
        flushX: boolean;
        flushY: boolean;
        flushFooter: boolean;
        transparent: boolean;
        shadow: boolean;
        private bodyEmpty;
        private resizeObserver;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private observeBodyContent;
        private measureBodyContent;
        protected render(): unknown;
    }
}
declare module "components/panel/index" {
    import ZnPanel from "components/panel/panel.component";
    export * from "components/panel/panel.component";
    export default ZnPanel;
    global {
        interface HTMLElementTagNameMap {
            'zn-panel': ZnPanel;
        }
    }
}
declare module "components/skeleton/skeleton.component" {
    import ZincElement from "internal/zinc-element";
    import type { CSSResultGroup } from "lit";
    /**
     * @summary Skeleton loaders provide visual placeholders while content is loading, improving perceived performance and user experience.
     * @documentation https://zinc.style/components/skeleton
     * @status experimental
     * @since 1.0
     *
     * @property {string} speed - Animation speed for the shimmer effect. Default: "3s"
     * @property {string} width - Width of the skeleton element. Default: "100%"
     * @property {string} height - Height of the skeleton element. Default: "20px"
     * @property {string} radius - Border radius of the skeleton element. Defaults to the theme's `--zn-skeleton-border-radius` (4px).
     */
    export default class ZnSkeleton extends ZincElement {
        static styles: CSSResultGroup;
        speed: string;
        width: string;
        height: string;
        radius: string;
        private handleAnimationStart;
        protected render(): unknown;
    }
}
declare module "components/skeleton/index" {
    import ZnSkeleton from "components/skeleton/skeleton.component";
    export * from "components/skeleton/skeleton.component";
    export default ZnSkeleton;
    global {
        interface HTMLElementTagNameMap {
            'zn-skeleton': ZnSkeleton;
        }
    }
}
declare module "components/style/style.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    export default class ZnStyle extends ZincElement {
        static styles: CSSResultGroup;
        private readonly localize;
        color: string;
        border: string;
        size: string;
        error: boolean;
        success: boolean;
        info: boolean;
        warning: boolean;
        primary: boolean;
        accent: boolean;
        center: boolean;
        display: null;
        font: string;
        width: string;
        height: string;
        pad: string;
        margin: string;
        muted: boolean;
        gutter: boolean;
        autoMargin: string;
        connectedCallback(): void;
        createRenderRoot(): this;
    }
}
declare module "components/style/index" {
    import ZnStyle from "components/style/style.component";
    export * from "components/style/style.component";
    export default ZnStyle;
    global {
        interface HTMLElementTagNameMap {
            'zn-style': ZnStyle;
        }
    }
}
declare module "components/data-table/data-table.component" {
    import { type CSSResultGroup, type PropertyValues, type TemplateResult } from 'lit';
    import { OverlayScrollbarController } from "internal/overlay-scrollbar";
    import { type TableTab } from "internal/table-tabs";
    import { type ZnFilterChangeEvent } from "events/zn-filter-change";
    import { type ZnSearchChangeEvent } from "events/zn-search-change";
    import ZincElement from "internal/zinc-element";
    import ZnAlert from "components/alert/index";
    import ZnBadge from "components/badge/index";
    import ZnButton from "components/button/index";
    import ZnChip from "components/chip/index";
    import ZnConfirm from "components/confirm/index";
    import ZnDataTableFilter, { type FilterField } from "components/data-table-filter/index";
    import ZnDataTableSearch from "components/data-table-search/index";
    import ZnDropdown from "components/dropdown/index";
    import ZnEmptyState from "components/empty-state/index";
    import ZnHoverContainer from "components/hover-container/index";
    import ZnIcon from "components/icon/index";
    import ZnInput from "components/input/index";
    import ZnMenu from "components/menu/index";
    import ZnMenuItem from "components/menu-item/index";
    import ZnOptGroup from "components/opt-group/index";
    import ZnOption from "components/option/index";
    import ZnPanel from "components/panel/index";
    import ZnSelect from "components/select/index";
    import ZnSkeleton from "components/skeleton/index";
    import ZnStyle from "components/style/index";
    interface Cell {
        text: string;
        subText?: string;
        column: string;
        color?: string;
        style?: string;
        iconSrc?: string;
        iconColor?: string;
        iconSize?: number;
        iconStyle?: string;
        hoverContent?: string;
        hoverPlacement?: string;
        chipColor?: string;
        badgeType?: string;
        badgeDot?: boolean;
        gaid?: string;
        sortValue?: string;
        uri?: string;
        target?: string;
        copyable?: boolean;
        title?: string;
    }
    interface RowGroup {
        label: string;
        rows: Row[];
    }
    interface Row {
        id: string;
        uri?: string;
        target?: string;
        actions?: ActionConfig[];
        cells: Cell[];
    }
    interface ResponseError {
        text: string;
        icon?: string;
        level?: 'primary' | 'error' | 'info' | 'success' | 'warning' | 'note';
    }
    interface Response {
        rows: Row[];
        perPage: number;
        total: number;
        page: number;
        error?: ResponseError;
    }
    export enum ActionSlots {
        delete = "delete-action",
        modify = "modify-action",
        actions = "actions",
        create = "create-action",
        filter = "filter",
        filter_top = "filter-top",
        sort = "sort",
        search = "search",
        inputs = "inputs"
    }
    interface ActionConfig {
        text: string;
        uri: string;
        target: string;
        gaid: string;
        confirmType: string;
        confirmTitle: string;
        confirmContent: string;
        icon: string;
        iconSrc?: string;
        color?: string;
        type: string;
    }
    interface HeaderConfig {
        key: string;
        label: string;
        required?: boolean;
        default?: boolean;
        sortable?: boolean;
        filterable?: boolean;
        hideHeader?: boolean;
        hideColumn?: boolean;
        secondary?: boolean;
        type?: string;
        align?: 'left' | 'right' | 'center';
        cellTemplate?: Cell;
        ifEmpty?: Cell;
    }
    type DisplayTemplate = (cell: Cell, row: Row, header: HeaderConfig) => TemplateResult | string;
    /**
     * @summary Data tables display large sets of tabular data with sorting, filtering, pagination and row selection.
     * @documentation https://zinc.style/components/data-table
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-alert
     * @dependency zn-badge
     * @dependency zn-button
     * @dependency zn-empty-state
     * @dependency zn-chip
     * @dependency zn-hover-container
     * @dependency zn-dropdown
     * @dependency zn-menu
     * @dependency zn-menu-item
     * @dependency zn-panel
     * @dependency zn-confirm
     * @dependency zn-skeleton
     * @dependency zn-data-table-search
     *
     * @slot search - Slot for search component, in the header's right-hand group.
     * @slot sort - Slot for sort component, in the header's right-hand group.
     * @slot filter - Slot for filter component, in the header's right-hand group.
     * @slot filter-top - Slot for a top-level filter component, rendered above the table's panel.
     * @slot delete-action - Slot for delete action button, shown in the header once rows are selected.
     * @slot modify-action - Slot for modify action button, shown in the header once rows are selected.
     * @slot actions - `zn-button` or `zn-confirm` elements listed in a header menu, enabled once rows are selected.
     * @slot create-action - Slot for create action button, at the end of the header's right-hand group.
     * @slot inputs - Slot for additional input controls.
     * @slot empty-state - Slot for custom empty state.
     * @slot no-results - Slot for a custom no-results state, shown when a search on a no-initial-load table returns no rows.
     */
    export default class ZnDataTable extends ZincElement {
        static styles: CSSResultGroup;
        protected readonly tableScrollbar: OverlayScrollbarController;
        static dependencies: {
            'zn-alert': typeof ZnAlert;
            'zn-badge': typeof ZnBadge;
            'zn-button': typeof ZnButton;
            'zn-empty-state': typeof ZnEmptyState;
            'zn-chip': typeof ZnChip;
            'zn-hover-container': typeof ZnHoverContainer;
            'zn-dropdown': typeof ZnDropdown;
            'zn-menu': typeof ZnMenu;
            'zn-menu-item': typeof ZnMenuItem;
            'zn-panel': typeof ZnPanel;
            'zn-confirm': typeof ZnConfirm;
            'zn-skeleton': typeof ZnSkeleton;
            'zn-style': typeof ZnStyle;
            'zn-icon': typeof ZnIcon;
            'zn-input': typeof ZnInput;
            'zn-opt-group': typeof ZnOptGroup;
            'zn-option': typeof ZnOption;
            'zn-select': typeof ZnSelect;
            'zn-data-table-search': typeof ZnDataTableSearch;
            'zn-data-table-filter': typeof ZnDataTableFilter;
        };
        dataUri: string;
        data: Row[] | Row;
        sortColumn: string;
        sortDirection: string;
        localSort: boolean;
        filter: string;
        search: string;
        wideColumn: string;
        key: string;
        headers: Record<string, HeaderConfig>;
        displayTemplates: Record<string, DisplayTemplate>;
        hiddenHeaders: string;
        hiddenColumns: string;
        unsortableHeaders: string;
        unsortable: boolean;
        noReorder: boolean;
        hidePagination: boolean;
        hideColumnSelect: boolean;
        hideRefresh: boolean;
        standalone: boolean;
        caption: string;
        emptyStateCaption: string;
        emptyStateIcon: string;
        /** Unit for the row total shown with the caption: "publishers" reads "16 publishers". */
        totalLabel: string;
        /** Unit used when the total is exactly one: "publisher" reads "1 publisher". Falls back to `total-label`. */
        totalLabelSingular: string;
        /** Tabs rendered inside the table. The selected tab's value is sent as `tab-param` with every request. */
        tabs: TableTab[];
        tabParam: string;
        /** Draws the tabs as a segmented control: a grey track with a pill that slides to the selected tab. */
        pillTabs: boolean;
        /** Hides tabs whose count is 0, except the first and the selected one. Tabs without a count always show. */
        hideEmptyTabs: boolean;
        /** The selected tab's value; the first tab when empty. */
        tab: string;
        /**
         * Fields for the funnel's filter builder. When set, the table renders its own zn-data-table-filter in the
         * header, in place of the `filter` slot, and the applied rules show as chips under the tabs. Rules are sent
         * as `filter`.
         */
        filterFields: FilterField[];
        private readonly _fieldsFilter;
        private readonly _tabRow;
        filters: [];
        method: 'GET' | 'POST';
        noInitialLoad: boolean;
        /**
         * When set, the table's non-default state (search, filter, sort, page, per-page and field values)
         *is mirrored to the URL query string and restored from it on load, so the view is shareable.
         */
        sharable: boolean;
        /**
         * When set, extra request params (search-component field values) are nested under a
         * `searchFields` object - with `q` mirroring the search text - instead of being merged at the
         * root of the request body.
         */
        wrapSearchFields: boolean;
        groupBy: string;
        groups: string;
        itemsPerPage: number;
        private _initialLoad;
        private _hasLoadedData;
        private _lastLoadHadRows;
        private _lastTableContent;
        private _headObserver;
        private _sharableInitialised;
        private _sharableDefaults;
        private readonly _urlManagedKeys;
        private readonly resizeObserver;
        private page;
        private totalPages;
        private _totalRows;
        private _rows;
        private _suggestionsKey;
        private numberOfRowsSelected;
        private selectedRows;
        private tableContainer;
        private hasSlotController;
        private _dataTask;
        private rowHasActions;
        private _expandedRows;
        private _hiddenCells;
        private _secondaryHeaders;
        private _deselectedColumns;
        private _columnOrder;
        private readonly reorderController;
        private _columnDefaultsApplied;
        private _formatTemplates;
        requestParams: Record<string, any>;
        refresh(): Promise<void>;
        private visibleHeaders;
        private selectableHeaders;
        /** @internal ReorderHost: the visible columns' keys in order. */
        reorderKeys(): string[];
        /** @internal ReorderHost: puts the visible columns in a new order, leaving deselected ones in their slots. */
        applyReorder(keys: string[]): void;
        /** @internal ReorderHost: the heading drawn for a column. */
        reorderRow(key: string): HTMLElement;
        /** @internal ReorderHost: the heading and every cell of a column. */
        reorderSlides(key: string): HTMLElement[];
        private reorderable;
        private renderDropLine;
        /** @internal ReorderHost: a column lands anywhere over the table, not just its headings. */
        reorderArea(): HTMLElement | null;
        /** @internal ReorderHost: the column's label, as a copy of the whole heading is unusable for a wide or wrapped one. */
        reorderGhost(key: string): HTMLDivElement;
        private columnCells;
        private isColumnVisible;
        private applyColumnDefaults;
        private toggleColumn;
        private static readonly _sharableKnownKeys;
        /**
         * Snapshot the initial (attribute-provided) value of every managed key, so the URL writer can
         * omit any key still holding its default - e.g. the table's default sort/direction, page 1 or the
         * default page size. Captured once, before the URL is read, so URL values are treated as deltas.
         */
        private _captureSharableDefaults;
        /**
         * Seed the table state from the URL query string (raw param names) when `sharable` is set. Runs
         * once, before the first render, so the initial data request already carries the shared state.
         */
        private _readSharableState;
        /**
         * Push the shared state back into the actual DOM fields so the UI reflects it. The search value
         * lives on the slotted <zn-data-table-search> and extra field params on the search/inputs fields
         * (all light-DOM descendants).
         */
        private _populateSharableFields;
        private _hasFieldNamed;
        private _setSharableFieldValue;
        /**
         * Mirror the current table state to the URL query string (raw param names) via replaceState.
         * A key is written only when its value differs from the captured default, so the default sort,
         * page 1, the default page size and empty search/filter/fields never clutter the URL. Unrelated
         * params (e.g. utm_*) are preserved.
         */
        private _updateSharableUrl;
        render(): TemplateResult<1>;
        protected willUpdate(changed: PropertyValues): void;
        connectedCallback(): void;
        protected firstUpdated(): void;
        protected updated(changed: PropertyValues): void;
        private syncPageIndicator;
        private publishFilterSuggestions;
        private getTemplate;
        disconnectedCallback(): void;
        filterChangeListener: (e: ZnFilterChangeEvent) => void;
        searchChangeListener: (e: ZnSearchChangeEvent) => void;
        private get isNarrowed();
        emptyState(): TemplateResult<1>;
        renderTable(data: Response): TemplateResult<1>;
        private renderErrorAlert;
        humanize(str: string): string;
        renderTableData(groups: RowGroup[], error?: ResponseError): TemplateResult<1>;
        private tableContent;
        private observeHead;
        getTableHeader(): TemplateResult<1>;
        private totalText;
        private activeTab;
        private renderTabs;
        private selectTab;
        private renderToolbar;
        private _toolbarQueued;
        private toolbarChanged;
        private toolbarParams;
        private getHeaderControls;
        private hasRows;
        private getFilter;
        private filterSource;
        private renderFilterChips;
        private fieldsFilterChange;
        private hasColumnSelect;
        private hasRefresh;
        private getColumnSelect;
        private getRefreshButton;
        private handleColumnSelect;
        getTableFooter(slot?: string): TemplateResult<1> | null;
        getRowsSelected(): TemplateResult<1> | null;
        getRowsPerPage(): TemplateResult<1> | null;
        private getPageRange;
        getPagination(): TemplateResult<1> | null;
        getActions(): TemplateResult<1>[];
        private getActionsMenu;
        private hideActionSources;
        private actionTrigger;
        private actionLabel;
        private runAction;
        goToPage(page: number): void;
        private keepPagerFocus;
        goToFirstPage(): void;
        goToPreviousPage(): void;
        goToNextPage(): void;
        goToLastPage(): void;
        updateRowsPerPage(event: Event): void;
        /** Selects every row on the page, or clears the selection when every row is already selected. */
        selectAll(): void;
        private toggleRowSelection;
        clearSelectedRows(): void;
        updateSort(key: string): () => void;
        renderCell(data: Cell, row?: Row, header?: HeaderConfig): TemplateResult | ZincElement;
        private updateActionKeys;
        private renderCellHeader;
        private sortState;
        private renderCellBody;
        private hasHiddenColumns;
        private renderExpanderCell;
        private renderDetailsRow;
        private toggleRowExpansion;
        private isRowSelected;
        private pruneSelectedRows;
        /** Rows are selectable when an action works on the selection; creating does not. */
        private isSelectable;
        private renderSelectAllCheckbox;
        private renderRowCheckbox;
        private handleCheckboxCellClick;
        private getRows;
        private getSelectedKeys;
        private updateKeys;
        private updateModifyKeys;
        private updateDeleteKeys;
        private extractComparable;
        private sortData;
        private sortLocalData;
        private loadingTable;
        private renderActions;
    }
}
declare module "components/data-table/index" {
    import ZnDataTable from "components/data-table/data-table.component";
    export * from "components/data-table/data-table.component";
    export default ZnDataTable;
    global {
        interface HTMLElementTagNameMap {
            'zn-data-table': ZnDataTable;
        }
    }
}
declare module "components/report-table/report-math" {
    import type { FilterField } from "components/data-table-filter/data-table-filter.component";
    export interface ReportValues {
        [key: string]: number | string | ReportValues;
    }
    export type ReportFormat = 'number' | 'decimal' | 'percent' | 'currency' | 'financial' | 'duration' | 'text';
    export type ReportStyle = 'none' | 'breakeven' | 'ibreakeven' | 'bold' | 'change' | 'targetmin' | 'target' | 'itarget' | 'bool';
    export interface ReportColumn {
        key: string;
        label: string;
        format?: ReportFormat;
        decimals?: number;
        style?: ReportStyle;
        /** The breakeven point, target, or value a bool column is good at; min is targetmin's lower bound. */
        threshold?: number;
        min?: number;
        summable?: boolean;
        currency?: string;
        value?: string;
        formula?: string;
    }
    export interface ReportGroup {
        label: string;
        columns: ReportColumn[];
    }
    /** gaid opens the uri in another console app. */
    export interface ReportLink {
        uri: string;
        target?: string;
        gaid?: string;
    }
    export interface ReportRow {
        id: string;
        label: string;
        uri?: string;
        target?: string;
        gaid?: string;
        values: ReportValues;
        links?: Record<string, ReportLink>;
    }
    export interface ReportOption {
        value: string;
        label: string;
        category?: string;
    }
    export type ReportFilterField = FilterField;
    export interface ReportResponse {
        dimension?: {
            label: string;
        };
        groups: ReportGroup[];
        rows: ReportRow[];
        totals?: Record<string, number>;
        currency?: string;
        groupBy?: string;
        groupBys?: ReportOption[];
        filterFields?: ReportFilterField[];
        error?: {
            text: string;
            icon?: string;
            level?: string;
        };
    }
    /** One value per label for each charted row, matched to the row by id. */
    export interface ReportChartResponse {
        labels: string[];
        series: {
            id: string;
            data: (number | null)[];
        }[];
    }
    type Formula = (values: ReportValues) => number;
    export function resolvePath(values: ReportValues | undefined, path: string): number;
    export function compileFormula(source: string): Formula;
    export function columnValue(column: ReportColumn, values: ReportValues): number;
    export function aggregate(rows: ReportValues[]): ReportValues;
    export function computeTotals(columns: ReportColumn[], rows: ReportRow[]): Record<string, number | null>;
    export type ColumnFilter = {
        op: 'gt' | 'gte' | 'lt' | 'lte' | 'eq';
        value: number;
    } | {
        op: 'between';
        min: number;
        max: number;
    } | {
        op: 'nonzero';
    } | {
        op: 'top' | 'bottom';
        count: number;
    } | {
        op: 'contains';
        text: string;
    };
    /**
     * Reads a typed column filter: `>1000`, `<=5`, `=0`, `10..50`, `!0`, `top 5`, `bottom 5`, or a bare number meaning
     * at least that. Grouping commas, currency symbols and `%` are ignored. Null when empty or not understood.
     */
    export function parseColumnFilter(raw: string, text?: boolean): ColumnFilter | null;
    /** Keeps the rows passing every filter. Top and bottom rank among the rows the other filters leave. */
    export function filterRows<R extends {
        id: string;
    }>(rows: R[], filters: {
        filter: ColumnFilter;
        value: (row: R) => number | string;
    }[]): R[];
}
declare module "components/report-table/report-format" {
    import type { ReportColumn } from "components/report-table/report-math";
    export function displayDecimals(column: ReportColumn): number;
    export function formatValue(column: ReportColumn, value: number | string | null, opts: {
        currency: string;
        locale?: string;
    }): string;
    export function unitLabel(column: ReportColumn, currency: string): string;
    export type ReportTone = 'report__pos' | 'report__warn' | 'report__neg' | '';
    /** Compared in display units, so a value that rounds to a threshold counts as on it. */
    export function toneClass(column: ReportColumn, value: number | null): ReportTone;
    /** One colour per line: the palette, then further rounds of it, alternately lighter and darker. */
    export function chartPalette(base: string[], count: number): string[];
}
declare module "components/date-range/date-range-math" {
    export type Iso = string;
    export interface DatePreset {
        label: string;
        from: Iso;
        to: Iso;
    }
    export interface RangeState {
        from: Iso | '';
        to: Iso | '';
    }
    export function toUtc(iso: Iso): Date;
    export function fromUtc(date: Date): Iso;
    export function isIso(value: unknown): value is Iso;
    export function addDays(iso: Iso, days: number): Iso;
    /** The same day `months` away, clamped to the target month's last day. */
    export function addMonths(iso: Iso, months: number): Iso;
    export function daysBetween(from: Iso, to: Iso): number;
    export function todayIso(now?: Date): Iso;
    export function defaultPresets(today: Iso): DatePreset[];
    export function monthGrid(year: number, month0: number, weekStart?: number): (Iso | null)[];
    export function formatDate(iso: Iso): string;
    export function rangeLabel(from: Iso, to: Iso): string;
    export function clampRange(range: {
        from: Iso;
        to: Iso;
    }, min: Iso | '', max: Iso | ''): {
        from: Iso;
        to: Iso;
    } | null;
    export function pick(state: RangeState, day: Iso): {
        from: Iso;
        to: Iso | '';
    };
}
declare module "components/chart/builders" {
    import type { EChartsOption } from 'echarts';
    export type ChartType = 'area' | 'bar' | 'donut' | 'funnel' | 'gauge' | 'heatmap' | 'line' | 'pie' | 'radar' | 'sankey' | 'scatter' | 'sunburst' | 'treemap';
    export interface SeriesItem {
        /** Stable identity for incremental live updates. */
        id?: string;
        animation?: boolean;
        animationDuration?: number;
        animationDurationUpdate?: number;
        animationEasingUpdate?: 'linear';
        animationThreshold?: number;
        name: string;
        data: any[];
        color?: string;
        /** Shown on its legend chip in place of its latest value, such as a total over the whole range. */
        summary?: string;
        /** Says what the series measures, as its legend chip's tooltip. */
        description?: string;
        /** Series sharing a stack ID are stacked, overriding the chart-wide `stacked` setting. */
        stack?: string;
        stackStrategy?: 'all' | 'samesign' | 'positive' | 'negative';
        /** Fill below a line, for example `{ opacity: 0.15 }`; `{ opacity: 0 }` keeps a stacked base invisible. */
        areaStyle?: Record<string, unknown>;
        lineStyle?: Record<string, unknown>;
        symbol?: string;
        /** Excludes the series from mouse interaction and tooltips. */
        silent?: boolean;
        z?: number;
    }
    export interface SankeyEdge {
        source: string;
        target: string;
        value: number;
    }
    export interface PieDataItem {
        name?: string;
        value: number;
        color?: string;
        itemStyle?: Record<string, unknown>;
    }
    export interface RadarIndicator {
        name: string;
        max?: number;
        min?: number;
        color?: string;
    }
    export interface BuilderProps {
        type: ChartType;
        data: SeriesItem[];
        categories: string[];
        xAxisType?: 'datetime' | 'category' | 'numeric';
        yAxisAppend?: string;
        /** An ISO 4217 code, such as USD, that formats every value as money in it. */
        currency?: string;
        stacked: boolean;
        enableAnimations: boolean | number;
        datapointSize: number;
        colors?: string[];
        theme: 'light' | 'dark';
        smooth?: boolean;
        scale?: boolean | number;
        textColor?: string;
        borderColor?: string;
        innerRadius?: number | string;
        outerRadius?: number | string;
        showLabels?: boolean;
        yCategories?: string[];
        indicators?: RadarIndicator[];
        minValue?: number;
        maxValue?: number;
        /** Marks each line's last point with a dot and hides the others. */
        markLatest?: boolean;
        /** Labels each line's last value at its end, when there are few enough lines for the labels to stay readable. */
        endLabels?: boolean;
        /** Series toggled off in the legend; a bar stack rounds and parts its outermost shown segments. */
        hiddenSeries?: string[];
        /** The colour the chart sits on, ringing the latest-point dot so it stays clear where lines cross. */
        surfaceColor?: string;
        /** The font the chart's text inherits, so charts use the theme's typeface rather than ECharts' default. */
        fontFamily?: string;
        /** Text that names things in the chart itself, such as flow stage labels; axis text stays `textColor`. */
        strongTextColor?: string;
        /** Turns a theme colour name (success, warning, danger, info, neutral) into a colour; others pass through. */
        resolveColor?: (color: string) => string;
    }
    /** A value as the chart's labels show it: money in its currency, other whole numbers as they are and the rest to one
     * decimal place, followed by `append`. */
    export function formatValue(value: number, append?: string, currency?: string): string;
    export function buildBarOption(props: BuilderProps): EChartsOption;
    export function buildLineOption(props: BuilderProps): EChartsOption;
    export function buildAreaOption(props: BuilderProps): EChartsOption;
    export function buildScatterOption(props: BuilderProps): EChartsOption;
    export function buildPieOption(props: BuilderProps): EChartsOption;
    export function buildRadarOption(props: BuilderProps): EChartsOption;
    export function buildGaugeOption(props: BuilderProps): EChartsOption;
    export function buildFunnelOption(props: BuilderProps): EChartsOption;
    export function buildHeatmapOption(props: BuilderProps): EChartsOption;
    export function buildTreemapOption(props: BuilderProps): EChartsOption;
    export function buildSunburstOption(props: BuilderProps): EChartsOption;
    export function buildSankeyOption(props: BuilderProps): EChartsOption;
}
declare module "components/chart/echarts-loader" {
    import type * as echartsCore from 'echarts/core';
    export type EChartsModule = typeof echartsCore;
    export function loadECharts(): Promise<EChartsModule>;
}
declare module "components/chart/live" {
    import type { SeriesItem } from "components/chart/builders";
    export interface LivePoint {
        at: number;
        value: number | null;
    }
    export interface LivePrediction {
        status: string;
        average_rates?: boolean;
        points: {
            at: number;
            expected: number;
            lower: number;
            upper: number;
            available: boolean;
        }[];
    }
    export interface LiveFrame {
        from: number;
        until: number;
        server_time: number;
        expires_at: number;
        resolution_seconds: number;
        metric: string;
        points: LivePoint[];
        prediction?: LivePrediction;
    }
    export interface LiveGrant {
        stream_url: string;
        expires_at: number;
        server_time: number;
    }
    /** Authoritative bucket replacement, never increment counts on delivery/reconnect. */
    export class LiveWindow {
        frame?: LiveFrame;
        private points;
        private prediction?;
        apply(value: unknown, snapshot: boolean): LiveFrame;
        advance(serverTime: number): void;
        get predictionStatus(): string;
        series(hideZero?: boolean): SeriesItem[];
    }
    /** One transport per chart. Grants renew only through a same-origin login gate. */
    export class LiveTransport {
        private source?;
        private timer?;
        private expiryTimer?;
        private abort?;
        private stopped;
        private generation;
        private retry;
        private renewing;
        private readonly frame;
        private readonly status;
        private readonly heartbeat?;
        constructor(frame: (data: unknown, snapshot: boolean) => void, status: (status: string) => void, heartbeat?: (serverTime: number) => void);
        start(streamURL: string, renewURL: string): void;
        stop(): void;
        private active;
        private deadline;
        private connect;
        private renew;
    }
}
declare module "components/chart/chart.component" {
    import { type ChartType, type RadarIndicator, type SeriesItem } from "components/chart/builders";
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnTooltip from "components/tooltip/index";
    export default class ZnChart extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-tooltip': typeof ZnTooltip;
        };
        type: ChartType;
        data: SeriesItem[];
        categories: string[];
        yCategories: string[];
        indicators: RadarIndicator[];
        xAxis: 'datetime' | 'category' | 'numeric';
        datapointSize: number;
        stacked: boolean;
        live: boolean;
        /** JSON series polled with `live`; otherwise fetched once, as a series array or `{categories, data}`. */
        dataUrl: string;
        streamUrl: string;
        liveRenewUrl: string;
        hideZero: boolean;
        liveInterval: number;
        height: number;
        enableAnimations: boolean | number;
        yAxisAppend: string;
        /** An ISO 4217 code, such as USD, that formats every value as money in it. */
        currency?: string;
        colors?: string[];
        syncGroup?: string;
        smooth: boolean;
        innerRadius?: number | string;
        outerRadius?: number | string;
        showLabels?: boolean;
        minValue?: number;
        maxValue?: number;
        /** On line and area charts, marks each series' latest point and hides the rest. */
        markLatest: boolean;
        /** Labels each line's latest value at its end, for up to four lines. */
        endLabels: boolean;
        /** Shows the series as chips above the chart, each with its latest value, that hide and show it when clicked. */
        legendChips: boolean;
        /** Hides the legend, for a chart whose series are named beside it. */
        hideLegend: boolean;
        /** Shows the loading placeholder while the page fetches the data itself; clearing it draws the data in. */
        pending: boolean;
        scale: boolean | number;
        /** On line, area, bar and scatter charts, dragging across the plot narrows the chart to the dragged range. */
        zoomable: boolean;
        private chart?;
        private plotInset;
        private echarts?;
        private initPromise?;
        private liveTimer?;
        private pollAbort?;
        private loadedUrl;
        /** Set while `data-url` loads; cartesian charts show a placeholder until the data arrives. */
        private loading;
        private loadingOut;
        private hiddenSeries;
        private legendHidden;
        private chipColors;
        private zoomLabel;
        private drag?;
        private riseIn;
        private liveStatus;
        private liveWindow;
        private replaceLiveSeries;
        private transport;
        private liveTransitionDuration;
        private liveSeries;
        private revealed;
        private revealObserver?;
        private awaitReveal;
        private static reducedMotion;
        private updateChart;
        private seriesColors;
        private toggleSeries;
        private canZoom;
        /** Shows the whole data set again after a drag has narrowed it. */
        resetZoom(): void;
        private xAxisInfo;
        private axisValue;
        private axisLabel;
        private plotBounds;
        private pointerX;
        private onZoomStart;
        private onZoomMove;
        private endDrag;
        private onZoomEnd;
        private onDataZoom;
        private static pointValue;
        private barTop;
        private showRuler;
        private hideRuler;
        private latestValue;
        private renderLegendChips;
        private prepareRise;
        private static readonly riseTypes;
        private static readonly viewOnly;
        protected willUpdate(changed: PropertyValues): void;
        protected updated(changed: PropertyValues): void;
        connectedCallback(): void;
        private tipShown;
        private hideTipOnScroll;
        private readonly resizeObserver;
        private sizePlot;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        protected getUpdateComplete(): Promise<boolean>;
        private getTheme;
        private getTextColor;
        private getPalette;
        private resolveColor;
        private getStrongTextColor;
        private getSurfaceColor;
        private getBorderColor;
        private buildOption;
        private initChart;
        private stopLive;
        private startLive;
        private loadData;
        private endLoading;
        private reinit;
        attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
        disconnectedCallback(): void;
        private renderLoading;
        protected render(): unknown;
    }
}
declare module "components/chart/index" {
    import ZnChart from "components/chart/chart.component";
    export * from "components/chart/chart.component";
    export default ZnChart;
    global {
        interface HTMLElementTagNameMap {
            'zn-data-chart': ZnChart;
        }
    }
}
declare module "internal/pointer-intent" {
    import type { ReactiveController, ReactiveControllerHost } from 'lit';
    /**
     * Tells a control whether its latest state change came from a pointer press, so keyboard and
     * programmatic changes (arrow keys, select-all, value sync) can skip their animation.
     */
    export class PointerIntentController implements ReactiveController {
        private host;
        private pressed;
        private readonly handlePointerDown;
        private readonly handleKeyDown;
        private readonly handleClick;
        constructor(host: ReactiveControllerHost & HTMLElement);
        hostConnected(): void;
        hostDisconnected(): void;
        /** Whether the change being handled now was pointer-initiated. Call synchronously from the state-change handler. */
        consume(): boolean;
    }
}
declare module "internal/selection-card" {
    /** Where a selection card renders its image, relative to the card's text. */
    export type SelectionCardImagePosition = 'top' | 'right' | 'bottom' | 'left';
    /**
     * Where a selection card renders its radio/checkbox indicator. `start` keeps the standard
     * inline position, except on a plain contained radio or checkbox which hides it like `none`.
     */
    export type SelectionCardControlPosition = 'start' | 'none' | 'top-left' | 'top-center' | 'top-right' | 'center-left' | 'center' | 'center-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
}
declare module "components/checkbox/checkbox.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnIcon from "components/icon/index";
    import type { SelectionCardControlPosition, SelectionCardImagePosition } from "internal/selection-card";
    import type { ZincFormControl } from "internal/zinc-element";
    type ColorOption = 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' | 'transparent';
    /**
     * @summary Checkboxes let users toggle an option on or off.
     * @documentation https://zinc.style/components/checkbox
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     *
     * @slot - The checkbox's label.
     * @slot image - Replaces the built-in image used by contained checkboxes.
     * @slot description - A description of the checkbox's label. Serves as help text for a checkbox item. Alternatively, you can use the `description` attribute.
     * @slot selected-content - Use to nest rich content (like an input) inside a selected checkbox item. Use only with the contained style.
     *
     * @event zn-blur - Emitted when the checkbox loses focus.
     * @event zn-change - Emitted when the checked state changes.
     * @event zn-focus - Emitted when the checkbox gains focus.
     * @event zn-input - Emitted when the checkbox receives input.
     * @event zn-invalid - Emitted when the form control has been checked for validity and its constraints aren't satisfied.
     *
     * @csspart base - The component's base wrapper.
     * @csspart control - The square container that wraps the checkbox's checked state.
     * @csspart control--checked - Matches the control part when the checkbox is checked.
     * @csspart control--indeterminate - Matches the control part when the checkbox is indeterminate.
     * @csspart checked-icon - The checked icon, an `<zn-icon>` element.
     * @csspart unchecked-icon - The unchecked icon, an `<zn-icon>` element.
     * @csspart indeterminate-icon - The indeterminate icon, an `<svg>` element.
     * @csspart image-container - The wrapper around the built-in image or image slot.
     * @csspart image - The built-in image.
     * @csspart card-title - The title inside a selection card.
     * @csspart label - The container that wraps the checkbox's label.
     * @csspart description - The container that wraps the checkbox's description.
     * @csspart selected-content - The container that wraps optional content that appears when a checkbox is checked.
     *
     * @cssproperty --zn-selection-card-image-width - Width of the built-in card image.
     * @cssproperty --zn-selection-card-image-height - Height of the built-in card image.
     * @cssproperty --zn-selection-card-min-height - Minimum height of a contained checkbox with an image.
     * @cssproperty --zn-checkbox-icon-only-size - Side of an icon-only checkbox's square hit area.
     * @cssproperty --zn-checkbox-icon-only-width - Width of an icon-only checkbox's hit area, when it isn't square.
     * @cssproperty --zn-checkbox-icon-only-background - Background of an unchecked icon-only checkbox.
     * @cssproperty --zn-checkbox-icon-only-hover-background - Background of an unchecked icon-only checkbox on hover.
     * @cssproperty --zn-checkbox-icon-only-active-background - Background of an unchecked icon-only checkbox while pressed.
     * @cssproperty --zn-checkbox-icon-only-checked-background - Background of a checked icon-only checkbox.
     * @cssproperty --zn-checkbox-icon-only-checked-border-color - Border of a checked icon-only checkbox.
     * @cssproperty --zn-checkbox-icon-only-checked-hover-background - Background of a checked icon-only checkbox on hover.
     * @cssproperty --zn-checkbox-icon-only-checked-active-background - Background of a checked icon-only checkbox while pressed.
     * @cssproperty --zn-checkbox-icon-only-checked-shadow - Shadow of a checked icon-only checkbox.
     * @cssproperty --zn-selection-card-content-min-width - Width the card text keeps before it wraps below the image.
     * @cssproperty --zn-selection-card-title-font-size - Font size of a selection card title.
     * @cssproperty --zn-selection-card-padding - Equal inset around the contents of a selection card.
     * @cssproperty --zn-selection-card-gap - Space between the image, title, and indicator gutter.
     * @cssproperty --zn-selection-card-control-offset - Distance between a positioned control and the card edge.
     * @cssproperty --zn-selection-card-border-radius - Corner radius of a contained container.
     */
    export default class ZnCheckbox extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
        };
        private readonly formControlController;
        private readonly hasSlotController;
        private readonly pointerIntent;
        input: HTMLInputElement;
        control: HTMLElement;
        private hasFocus;
        title: string;
        /** The name of the checkbox, submitted as a name/value pair with form data. */
        name: string;
        /** The current value of the checkbox, submitted as a name/value pair with form data. */
        value: string;
        /** Title rendered inside the card. The default slot takes precedence when provided. */
        cardTitle: string;
        /** The unchecked value of the checkbox, submitted as a name/value pair with form data. */
        uncheckedValue: string;
        /** The checkbox's size. */
        size: 'small' | 'medium' | 'large';
        /** Disables the checkbox. */
        disabled: boolean;
        /** Draws the checkbox in a checked state. */
        checked: boolean;
        /**
         * Draws the checkbox in an indeterminate state. This is usually applied to checkboxes that represents a "select
         * all/none" behavior when associated checkboxes have a mix of checked and unchecked states.
         */
        indeterminate: boolean;
        /** Draws a container around the checkbox. */
        contained: boolean;
        /** Squares off the corners of the container drawn by `contained`, which is rounded by default. */
        square: boolean;
        /** Centres the text of a contained checkbox that has no image or `card-title`. */
        centered: boolean;
        /** URL for the image shown in a contained checkbox. */
        src: string;
        /** Accessible text for the built-in image. Leave empty when the image is decorative. */
        imageAlt: string;
        /** Places the image above, beside, or below the checkbox's text. Requires `contained`. */
        imagePosition: SelectionCardImagePosition;
        /**
         * Places the checkbox indicator within a contained card. A contained checkbox without an image or `card-title` hides it
         * at `start`, as does `none`. Requires `contained`.
         */
        controlPosition: SelectionCardControlPosition;
        /** Removes a container around the checkbox. */
        borderless: boolean;
        /** Applies styles relevant to checkboxes in a horizontal layout. */
        horizontal: boolean;
        /** The default value of the form control. Primarily used for resetting the form control. */
        defaultChecked: boolean;
        /**
         * By default, form controls are associated with the nearest containing `<form>` element. This attribute allows you
         * to place the form control outside of a form and associate it with the form that has this `id`. The form must be in
         * the same document or shadow root for this to work.
         */
        form: string;
        /** Makes the checkbox a required field. */
        required: boolean;
        /** Submits the form when checkbox is clicked. */
        submitOnClick: boolean;
        /** The checkbox's help text. If you need to display HTML, use the `description` slot instead. */
        description: string;
        label: string;
        labelTooltip: string;
        /** The icon to show when the checkbox is checked. */
        checkedIcon: string;
        /** The icon to show when the checkbox is unchecked. Defaults to a muted `checked-icon`. */
        uncheckedIcon: string;
        /** The color of the checkbox. */
        color: ColorOption;
        /** The color of the checkbox when checked. Overrides `color`. */
        checkedColor: ColorOption;
        /** The color of the checkbox when unchecked. Overrides `color`. */
        uncheckedColor: ColorOption;
        /** Gets the validity state object */
        get validity(): ValidityState;
        get isChecked(): boolean;
        /** Gets the validation message */
        get validationMessage(): string;
        firstUpdated(): void;
        private handleClick;
        private handleBlur;
        private handleInput;
        private handleInvalid;
        private handleFocus;
        private handleSelectedContentClick;
        handleDisabledChange(): void;
        handleStateChange(): Promise<void>;
        /** Simulates a click on the checkbox. */
        click(): void;
        /** Sets focus on the checkbox. */
        focus(options?: FocusOptions): void;
        /** Removes focus from the checkbox. */
        blur(): void;
        /** Checks for validity but does not show a validation message. Returns `true` when valid and `false` when invalid. */
        checkValidity(): boolean;
        /** Gets the associated form, if one exists. */
        getForm(): HTMLFormElement | null;
        /** Checks for validity and shows the browser's validation message if the control is invalid. */
        reportValidity(): boolean;
        /**
         * Sets a custom validation message. The value provided will be shown to the user when the form is submitted. To clear
         * the custom validation message, call this method with an empty string.
         */
        setCustomValidity(message: string): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/checkbox/index" {
    import ZnCheckbox from "components/checkbox/checkbox.component";
    export * from "components/checkbox/checkbox.component";
    export default ZnCheckbox;
    global {
        interface HTMLElementTagNameMap {
            'zn-checkbox': ZnCheckbox;
        }
    }
}
declare module "components/date-range/date-range.component" {
    import { type DatePreset } from "components/date-range/date-range-math";
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    import ZnDatepicker from "components/datepicker/index";
    import ZnIcon from "components/icon/index";
    /**
     * @summary A button showing a date range that opens a two-month calendar with quick ranges.
     * @documentation https://zinc.style/components/date-range
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-button
     * @dependency zn-icon
     * @dependency zn-datepicker
     *
     * @slot trigger - Content that opens the picker in place of the built-in button, such as a tab's label.
     *
     * @event zn-change - Emitted when a range is applied, with `{from, to}` as its detail.
     *
     * @csspart trigger - The button that opens the picker, or the wrapper around the trigger slot.
     *
     * @cssproperty --zn-date-range-trigger-padding - Padding around the trigger slot, so a host stretched over a tab's
     * padding stays clickable across it.
     * @csspart popover - The picker popover.
     */
    export default class ZnDateRange extends ZincElement {
        static styles: CSSResultGroup;
        static formAssociated: boolean;
        static dependencies: {
            'zn-button': typeof ZnButton;
            'zn-icon': typeof ZnIcon;
            'zn-datepicker': typeof ZnDatepicker;
        };
        /** The first day of the range, `YYYY-MM-DD`. Defaults to today. */
        from: string;
        /** The last day of the range, `YYYY-MM-DD`. Defaults to today. */
        to: string;
        /** The earliest day that can be picked. */
        min: string;
        /** The latest day that can be picked. */
        max: string;
        /** Quick ranges as a JSON array of `{label, from, to}`, replacing the default ones. */
        presets: DatePreset[] | undefined;
        /** A short line shown under the calendar, such as how the range is used. */
        note: string;
        /** Submits `name[from]` and `name[to]` with the form. */
        name: string;
        /** The trigger button's size. */
        size: 'small' | 'medium' | 'large';
        private draft;
        private view;
        private focusDay;
        private readonly internals;
        private readonly hasSlotController;
        private readonly anchor;
        constructor();
        protected updated(changed: PropertyValues): void;
        private get rangeFrom();
        private get rangeTo();
        private get narrow();
        private get bounds();
        private syncFormValue;
        /** Opens the picker. */
        show(): Promise<void>;
        /** Closes the picker without applying. */
        hide(): void;
        private close;
        private toggle;
        private presetRange;
        private focusTrigger;
        private applyRange;
        private showMonth;
        private shiftMonth;
        private shiftTo;
        private isDisabled;
        private choose;
        private visible;
        private dayKeydown;
        private typed;
        private pickerBound;
        private stop;
        private handled;
        private triggerKeydown;
        render(): import("lit-html").TemplateResult<1>;
        private renderPopover;
        private renderMonth;
    }
}
declare module "components/date-range/index" {
    import ZnDateRange from "components/date-range/date-range.component";
    export * from "components/date-range/date-range.component";
    export default ZnDateRange;
    global {
        interface HTMLElementTagNameMap {
            'zn-date-range': ZnDateRange;
        }
    }
}
declare module "components/tray/tray.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    /**
     * @summary Lays a toolbar's filter controls out inline, and on narrow screens folds them behind one summary button
     * that opens them in a bottom sheet.
     * @documentation https://zinc.style/components/tray
     * @status experimental
     * @since 2.0
     *
     * @dependency zn-button
     *
     * @event zn-show - Emitted when the sheet opens.
     * @event zn-close - Emitted when the sheet closes.
     * @event zn-collapse - Emitted when the controls fold into the sheet.
     * @event zn-expand - Emitted when the controls return inline.
     *
     * @slot - The filter controls: search, date range, filter, group-by and the like.
     * @slot header-actions - Beside the sheet's heading, such as a reset button.
     *
     * @csspart trigger - The summary button shown while collapsed.
     * @csspart sheet - The bottom sheet.
     * @csspart header - The sheet's header.
     * @csspart body - The sheet's body, holding the controls.
     * @csspart footer - The sheet's footer.
     */
    export default class ZnTray extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-button': typeof ZnButton;
        };
        sheet: HTMLDialogElement;
        /** The sheet's heading, and the trigger's text when there is no summary. */
        label: string;
        /** What the controls are set to, shown on the trigger, e.g. "1–31 Oct 2026 · Department". */
        summary: string;
        /** How many filters are applied, shown as a badge on the trigger. */
        count: number;
        /** The text of the button that closes the sheet. */
        doneLabel: string;
        /** The viewport width, in px, at or below which the controls fold into the sheet. */
        breakpoint: number;
        /** Set while the viewport is at or below the breakpoint. Read only. */
        collapsed: boolean;
        /** Whether the sheet is open. Only takes effect while collapsed. */
        open: boolean;
        private media;
        connectedCallback(): void;
        disconnectedCallback(): void;
        protected willUpdate(changed: PropertyValues<this>): void;
        protected updated(changed: PropertyValues<this>): void;
        /** Opens the sheet, when collapsed. */
        show(): void;
        /** Closes the sheet. */
        hide(): void;
        private watchMedia;
        private syncCollapsed;
        private handleCancel;
        private handleNativeClose;
        private handleSheetClick;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/tray/index" {
    import ZnTray from "components/tray/tray.component";
    export * from "components/tray/tray.component";
    export default ZnTray;
    global {
        interface HTMLElementTagNameMap {
            'zn-tray': ZnTray;
        }
    }
}
declare module "components/report-table/report-table.component" {
    import { type DatePreset } from "components/date-range/date-range-math";
    import { type ReportColumn, type ReportFilterField, type ReportOption, type ReportResponse, type ReportRow } from "components/report-table/report-math";
    import { type CSSResultGroup, type PropertyValues, type TemplateResult } from 'lit';
    import { OverlayScrollbarController } from "internal/overlay-scrollbar";
    import ZincElement from "internal/zinc-element";
    import ZnAlert from "components/alert/index";
    import ZnButton from "components/button/index";
    import ZnChart from "components/chart/index";
    import ZnCheckbox from "components/checkbox/index";
    import ZnDataTableFilter from "components/data-table-filter/index";
    import ZnDataTableSearch from "components/data-table-search/index";
    import ZnDateRange from "components/date-range/index";
    import ZnDropdown from "components/dropdown/index";
    import ZnEmptyState from "components/empty-state/index";
    import ZnIcon from "components/icon/index";
    import ZnMenu from "components/menu/index";
    import ZnMenuItem from "components/menu-item/index";
    import ZnPanel from "components/panel/index";
    import ZnSkeleton from "components/skeleton/index";
    import ZnTray from "components/tray/index";
    /**
     * @summary A grouped report: one row per value of a dimension, read column by column, with a total row.
     * @documentation https://zinc.style/components/report-table
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-alert
     * @dependency zn-button
     * @dependency zn-chart
     * @dependency zn-checkbox
     * @dependency zn-data-table-filter
     * @dependency zn-data-table-search
     * @dependency zn-date-range
     * @dependency zn-dropdown
     * @dependency zn-empty-state
     * @dependency zn-icon
     * @dependency zn-menu
     * @dependency zn-menu-item
     * @dependency zn-panel
     * @dependency zn-skeleton
     *
     * @event zn-report-change - Emitted when the type, group by, date range or filter is changed, before the report is fetched again.
     *
     * @slot inputs - Inputs whose name and value are sent with every request (csrf tokens and similar).
     * @slot empty-state - Replaces the default empty state.
     */
    export default class ZnReportTable extends ZincElement {
        static styles: CSSResultGroup;
        protected readonly reportScrollbar: OverlayScrollbarController;
        static dependencies: {
            'zn-alert': typeof ZnAlert;
            'zn-button': typeof ZnButton;
            'zn-chart': typeof ZnChart;
            'zn-checkbox': typeof ZnCheckbox;
            'zn-date-range': typeof ZnDateRange;
            'zn-dropdown': typeof ZnDropdown;
            'zn-empty-state': typeof ZnEmptyState;
            'zn-tray': typeof ZnTray;
            'zn-icon': typeof ZnIcon;
            'zn-menu': typeof ZnMenu;
            'zn-menu-item': typeof ZnMenuItem;
            'zn-data-table-filter': typeof ZnDataTableFilter;
            'zn-data-table-search': typeof ZnDataTableSearch;
            'zn-panel': typeof ZnPanel;
            'zn-skeleton': typeof ZnSkeleton;
        };
        dataUri: string;
        method: 'GET' | 'POST';
        caption: string;
        type: string;
        groupBy: string;
        from: string;
        to: string;
        filter: string;
        currency: string;
        locale: string;
        /** Report types, shown as tabs when there are two or more. `type` defaults to the first. */
        types: ReportOption[];
        /** Group by options; those with a `category` are listed under its heading. */
        groupBys: ReportOption[];
        /** Fields for the funnel's filter builder. The funnel is hidden when there are none. */
        filterFields: ReportFilterField[];
        /** Quick ranges for the date range, replacing the default ones. */
        presets: DatePreset[] | undefined;
        /** The latest day that can be picked. Defaults to today. */
        maxDate: string;
        /** A short line shown under the date range's calendar. */
        dateNote: string;
        searchPlaceholder: string;
        /** Mirrors the type, group by, dates, filter and search to the URL query string, and reads them back on load. */
        sharable: boolean;
        /** Leaves out columns that are zero or empty in every row, and groups left without columns. */
        hideEmptyColumns: boolean;
        /** Gives each row a tick box that highlights it, with one in the heading for every row shown. */
        selectable: boolean;
        /** Shades number cells by their size against the largest in their column. */
        heatmap: boolean;
        /**
         * Where ticked rows are charted from. Adds a Chart button and a column picker to the bar shown while rows are ticked,
         * and implies `selectable`.
         */
        chartUri: string;
        /** Adds a row under the headings for filtering the rows shown by each column's values, without fetching again. */
        columnFilters: boolean;
        protected response: ReportResponse | null;
        protected search: string;
        private sortKey;
        private trayCollapsed;
        private sortDirection;
        private selected;
        private filterText;
        private focusedFilter;
        private filterAnchor;
        private chartOpen;
        private filtersOpen;
        private chartMetric;
        private sharableDefaults;
        private adoption;
        private dimObserver;
        private readonly groupByPopover;
        private readonly filterEl;
        private readonly tabRow;
        private readonly hasSlotController;
        private readonly _task;
        private readonly chartTask;
        connectedCallback(): void;
        protected willUpdate(): void;
        protected updated(changed: PropertyValues): void;
        refresh(): Promise<void>;
        protected visibleRows(): ReportRow[];
        protected totalsFor(rows: ReportRow[]): Record<string, number | null>;
        protected columns(): ReportColumn[];
        private activeColumnFilters;
        private dimensionColumn;
        private filterValue;
        private sortRows;
        private sortState;
        private cycleSort;
        private change;
        private activeGroupBys;
        private activeFilterFields;
        private hasCategories;
        private dimensionLabel;
        private readSharableState;
        private writeSharableState;
        private inputParams;
        private format;
        private cellValue;
        private renderLink;
        private cellClasses;
        private displayGroups;
        private heatScales;
        private renderTable;
        private isFiltered;
        private renderFilterRow;
        private renderFilterCell;
        private describeFilter;
        private renderFilterHelp;
        private renderNoMatches;
        private setFilterText;
        private clearColumnFilters;
        private focusFilter;
        private blurFilter;
        private trackFilterAnchor;
        private filterKeydown;
        private renderHeading;
        private filterRowShown;
        private hasFilterText;
        private renderFilterToggle;
        private toggleFilterRow;
        private renderSelectAll;
        private isSelectable;
        private toggleRow;
        private toggleAll;
        private setSelected;
        private selectedRows;
        private chartRows;
        private chartColumns;
        private chartColumn;
        private renderSelectionBar;
        private toggleChartAll;
        private closeChart;
        private renderMetricPicker;
        private themeChartColors;
        private renderChart;
        private renderBody;
        private renderSkeleton;
        private renderRowCount;
        private groupByLabel;
        private renderGroupBy;
        private renderGroupByOptions;
        private renderGroupByPopover;
        private renderChip;
        private renderSheetDates;
        private renderSheetGroupBy;
        private renderSheetFilter;
        private openFilter;
        private resetFilters;
        private traySummary;
        private toggleGroupBy;
        private selectGroupBy;
        private handleSearch;
        private observeDim;
        disconnectedCallback(): void;
        private handleFilter;
        private handleTrayFold;
        private handleRange;
        private renderActions;
        render(): TemplateResult<1>;
    }
}
declare module "components/report-table/index" {
    import ZnReportTable from "components/report-table/report-table.component";
    export * from "components/report-table/report-table.component";
    export default ZnReportTable;
    global {
        interface HTMLElementTagNameMap {
            'zn-report-table': ZnReportTable;
        }
    }
}
declare module "components/cols/cols.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Cols lay their children out in columns with configurable layouts, gaps, borders and padding.
     * @documentation https://zinc.style/components/columns
     * @status experimental
     * @since 1.0
     *
     *
     *
     * @slot - The default slot.
     *
     * @csspart base - The component's base wrapper.
     *
     */
    export default class ZnCols extends ZincElement {
        static styles: CSSResultGroup;
        layout: string;
        /**
         * Container width the columns collapse to a single column below, as one of the named zinc
         * container sizes (sm, smp, ph, md, lg, hd, 3k, 4k). Defaults to `lg` when a child declares
         * `stack-order` or `stack-split`, otherwise the columns never explicitly stack.
         */
        stackAt: string;
        maxColumns: number;
        /** Minimum width in px of a one-unit column before the row wraps; a column of layout `n` asks for n times this. Defaults to 250. */
        basis: number;
        noGap: boolean;
        border: boolean;
        pad: boolean;
        divide: boolean;
        padX: boolean;
        padY: boolean;
        private readonly childObserver;
        private readonly resizeObserver;
        connectedCallback(): void;
        disconnectedCallback(): void;
        protected updated(changed: PropertyValues<this>): void;
        /**
         * Flags each child that ends its row, and each child on the last row, as laid out, so `divide` only draws
         * between neighbours however the columns have wrapped.
         */
        private markRowEnds;
        /**
         * Reads the `stack-order` attribute of an element, returning null when it does not declare one.
         */
        private stackOrder;
        /**
         * Applies the declared stack order to an element. `--zn-stacked` is 0 until the container
         * query in our stylesheet flips it to 1, so ordering only kicks in once stacked.
         */
        private applyStackOrder;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/cols/index" {
    import ZnCols from "components/cols/cols.component";
    export * from "components/cols/cols.component";
    export default ZnCols;
    global {
        interface HTMLElementTagNameMap {
            'zn-cols': ZnCols;
        }
    }
}
declare module "components/defined-label/defined-label.component" {
    import { type CSSResultGroup, type PropertyValues, type TemplateResult } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    import ZnDropdown from "components/dropdown/index";
    import ZnInput from "components/input/index";
    import ZnOption from "components/option/index";
    import ZnSelect from "components/select/index";
    import type { ZincFormControl } from "internal/zinc-element";
    interface PredefinedLabel {
        name: string;
        options?: string[];
    }
    /**
     * @summary This component provides a labeled input with support for predefined and custom labels,
     * allowing users to select or enter label-value pairs within a dropdown interface.
     * @documentation https://zinc.style/components/defined-label
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-button
     * @dependency zn-dropdown
     * @dependency zn-input
     * @dependency zn-option
     * @dependency zn-select
     *
     * @csspart input - The component's main input.
     * @csspart input-value - The label's value inputs.
     */
    export default class ZnDefinedLabel extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-button': typeof ZnButton;
            'zn-dropdown': typeof ZnDropdown;
            'zn-input': typeof ZnInput;
            'zn-option': typeof ZnOption;
            'zn-select': typeof ZnSelect;
        };
        private readonly formControlController;
        input: ZnInput;
        dropdown: ZnDropdown;
        /** The selected label key. Also acts as the filter while typing. */
        value: string;
        /** The value entered for the selected label. Submitted as `label:value` when present. */
        inputValue: string;
        /** The size of the main input. */
        inputSize: 'x-small' | 'small' | 'medium' | 'large';
        /** The name of the control. Used for form submission. */
        name: string;
        /** The title of the main input. */
        title: string;
        /** Disables the control. */
        disabled: boolean;
        /** Allows labels that aren't in the predefined list. */
        allowCustom: boolean;
        /** The predefined labels. Entries are either a string or `{name, options}`. */
        predefinedLabels: (PredefinedLabel | string)[];
        get validationMessage(): string;
        get validity(): ValidityState;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(message: string): void;
        handleValueChange(): Promise<void>;
        protected firstUpdated(changedProperties: PropertyValues): void;
        private getFilteredLabels;
        private handleChange;
        private handleInput;
        private handleClick;
        private handleInputValueChange;
        private handleFormSubmit;
        private renderValueControl;
        private renderRow;
        render(): TemplateResult<1>;
    }
}
declare module "components/defined-label/index" {
    import ZnDefinedLabel from "components/defined-label/defined-label.component";
    export * from "components/defined-label/defined-label.component";
    export default ZnDefinedLabel;
    global {
        interface HTMLElementTagNameMap {
            'zn-defined-label': ZnDefinedLabel;
        }
    }
}
declare module "components/note/note.component" {
    import { type colors } from "components/data-select/providers/color-data-provider";
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Notes display important information with an optional caption, date and expandable content.
     * @documentation https://zinc.style/components/note
     * @status experimental
     * @since 1.0
     *
     * @slot caption - The note's caption.
     * @slot date - The note's date.
     * @slot body - The note's body.
     */
    export default class ZnNote extends ZincElement {
        static styles: CSSResultGroup;
        color: typeof colors[number];
        caption: string;
        date: string;
        body: string;
        private readonly hasSlotController;
        private expanded;
        private _toggleExpand;
        protected render(): unknown;
    }
}
declare module "components/note/index" {
    import ZnNote from "components/note/note.component";
    export * from "components/note/note.component";
    export default ZnNote;
    global {
        interface HTMLElementTagNameMap {
            'zn-note': ZnNote;
        }
    }
}
declare module "components/tile/tile.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnIcon from "components/icon/index";
    import ZnSkeleton from "components/skeleton/index";
    /**
     * @summary Tiles are list items with an image, caption, description, properties and actions.
     * @documentation https://zinc.style/components/tile
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     * @dependency zn-skeleton
     *
     * @slot - The default slot.
     *
     * @csspart icon - The tinted square around the icon.
     *
     * @cssproperty --zn-tile-hover-caption-color - The caption color while a linked tile is hovered.
     * @cssproperty --zn-tile-hover-caption-decoration - The caption text decoration while a linked tile is hovered.
     */
    export default class ZnTile extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
            'zn-skeleton': typeof ZnSkeleton;
        };
        private readonly hasSlotController;
        caption: string;
        description: string;
        /** Shows the icon in a tinted square before the caption. */
        icon: string;
        /** The tint of the icon square: `success`, `warning`, `danger`, `info`, `ai` or `neutral`. */
        iconColor: 'success' | 'warning' | 'danger' | 'info' | 'ai' | 'neutral';
        href: string;
        dataTarget: string;
        gaid: string;
        dataUri: string;
        flush: boolean;
        flushX: boolean;
        flushY: boolean;
        inline: boolean;
        /** Renders the caption in the normal table-content weight instead of bold. */
        plain: boolean;
        /** Moves the actions under the caption and description when the tile is narrower than 600px. */
        stackActions: boolean;
        /**
         * Shows skeleton bars in place of the caption and description while content loads. Add `icon`, with or without
         * a value, to include an icon placeholder.
         */
        loading: boolean;
        /** Set by `zn-tile-group` to lay the tile out as a shared-column subgrid row. */
        grouped: boolean;
        protected updated(changed: PropertyValues<this>): void;
        private _isLink;
        private _handleLinkKeyDown;
        private _handleActionsClick;
        render(): import("lit-html").TemplateResult;
    }
}
declare module "components/tile/index" {
    import ZnTile from "components/tile/tile.component";
    export * from "components/tile/tile.component";
    export default ZnTile;
    global {
        interface HTMLElementTagNameMap {
            'zn-tile': ZnTile;
        }
    }
}
declare module "components/tile-group/tile-group.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Aligns a list of `zn-tile` rows into shared, content-driven columns so values
     * and actions line up across every row, with optional dividing borders.
     * @documentation https://zinc.style/components/tile-group
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-tile
     *
     * @slot - One or more `zn-tile` elements.
     *
     * @csspart base - The component's base wrapper (the grid container).
     *
     * @cssproperty --zn-tile-cols - The number of value/action columns (set automatically).
     */
    export default class ZnTileGroup extends ZincElement {
        static styles: CSSResultGroup;
        /** Draws a dividing border between rows. */
        divide: boolean;
        private _mutationObserver;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private _handleSlotChange;
        private _sync;
        protected render(): unknown;
    }
}
declare module "components/tile-group/index" {
    import ZnTileGroup from "components/tile-group/tile-group.component";
    export * from "components/tile-group/tile-group.component";
    export default ZnTileGroup;
    global {
        interface HTMLElementTagNameMap {
            'zn-tile-group': ZnTileGroup;
        }
    }
}
declare module "components/tile-property/tile-property.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Tile properties show a captioned value, with an optional icon, inside a tile.
     * @documentation https://zinc.style/components/tile-property
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     */
    export default class ZnTileProperty extends ZincElement {
        static styles: CSSResultGroup;
        caption: string;
        description: string;
        icon: string;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/tile-property/index" {
    import ZnTileProperty from "components/tile-property/tile-property.component";
    export * from "components/tile-property/tile-property.component";
    export default ZnTileProperty;
    global {
        interface HTMLElementTagNameMap {
            'zn-tile-property': ZnTileProperty;
        }
    }
}
declare module "components/channel-tile/channel-tile.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    export type ChannelTileColor = 'default' | 'primary' | 'info' | 'success' | 'warning' | 'error' | 'disabled';
    /**
     * @summary A channel/queue slot tile with two faces: an active (occupied) state
     * showing an in-progress item, and an available (empty) state advertising
     * capacity — optionally reserving an incoming item with an auto-accept countdown.
     * @documentation https://zinc.style/components/channel-tile
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-button
     * @dependency zn-icon
     *
     * @event zn-accept - Emitted when an available tile is accepted (click or auto-accept).
     *  Cancelable — call `preventDefault()` to suppress the built-in `accept-uri` fetch.
     * @event zn-reject - Emitted when the reject control is pressed.
     *
     * @slot title - Replaces the primary line. Falls back to the `title` attribute (or "Available" when unset in the available state).
     * @slot subtitle - Replaces the secondary line. Falls back to the `subtitle` attribute.
     * @slot leading - Replaces the leading icon in the active state.
     * @slot action - Action content for the available state (e.g. a form). Falls back to a default accept button.
     * @slot footer - Trailing content (e.g. status badges) in the active state.
     *
     * @csspart base - The component's base wrapper.
     * @csspart progress - The progress indicator (incoming countdown overlay or active progress bar).
     *
     * @cssproperty --channel-tile-color - Resolved accent color (set from the `color` property).
     */
    export default class ZnChannelTile extends ZincElement {
        static styles: CSSResultGroup;
        /** Renders the empty/available face instead of the active face. */
        available: boolean;
        /** (Available only) the tile is reserving an incoming item awaiting acceptance. */
        incoming: boolean;
        /** Free-form grouping/theming key (reflected so consumers can query/style by it). */
        variant: string;
        /** Top-bar text (e.g. brand). */
        header: string;
        /** Leading icon (active state). */
        icon: string;
        /** Accent color driving the leading icon and `--channel-tile-color`. */
        color: ChannelTileColor;
        /** Primary line. Defaults to "Available" in the available state when unset. */
        title: string;
        /** Secondary line. */
        subtitle: string;
        /** (Active only) progress bar fill, 0–100. */
        progress: number;
        /** (Active only) CSS color for the progress bar fill. */
        progressColor: string;
        /** Identifier carried in `zn-accept` / `zn-reject` event details. */
        itemId: string;
        /** (Available only) when set, accepting fetches this URI unless `zn-accept` is canceled. */
        acceptUri: string;
        /** (Available/incoming) epoch (seconds or millis) at which the reservation window ends. */
        reservedUntil: number;
        /** (Available/incoming) auto-accept window length in milliseconds. */
        autoAcceptDelay: number;
        /** (Available/incoming) whether a reject control is offered. */
        rejectable: boolean;
        /** Icon for the built-in accept button. */
        acceptIcon: string;
        /** Optional analytics id forwarded to the built-in accept button. */
        acceptGaid: string;
        /** Icon for the reject control. */
        rejectIcon: string;
        /** Accessible label for the reject control. */
        rejectLabel: string;
        private _tickInterval;
        private _autoAcceptFired;
        protected firstUpdated(changed: PropertyValues): void;
        disconnectedCallback(): void;
        protected updated(changed: PropertyValues): void;
        private _isCountingDown;
        private _startTicker;
        private _stopTicker;
        private _maybeAutoAccept;
        private _accept;
        private _reservedUntilMs;
        private _countdownPercent;
        private _remainingSeconds;
        private _handleReject;
        private _handleClick;
        private _handleKeyDown;
        protected render(): unknown;
        private _renderLeading;
        private _renderAvailableAction;
    }
}
declare module "components/channel-tile/index" {
    import ZnChannelTile from "components/channel-tile/channel-tile.component";
    export * from "components/channel-tile/channel-tile.component";
    export default ZnChannelTile;
    global {
        interface HTMLElementTagNameMap {
            'zn-channel-tile': ZnChannelTile;
        }
    }
}
declare module "components/simple-chart/simple-chart.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary A simple, pre-styled bar chart.
     * @documentation https://zinc.style/components/simple-chart
     * @status experimental
     * @since 1.0
     */
    export default class ZnSimpleChart extends ZincElement {
        static styles: CSSResultGroup;
        datasets?: {
            data: number[];
        }[];
        labels?: string[];
        enableAnimations: boolean | number;
        private chart?;
        private initPromise?;
        private readonly resizeObserver;
        firstUpdated(): void;
        protected getUpdateComplete(): Promise<boolean>;
        private initChart;
        disconnectedCallback(): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/simple-chart/index" {
    import ZnSimpleChart from "components/simple-chart/simple-chart.component";
    export * from "components/simple-chart/simple-chart.component";
    export default ZnSimpleChart;
    global {
        interface HTMLElementTagNameMap {
            'zn-simple-chart': ZnSimpleChart;
        }
    }
}
declare module "events/zn-menu-select" {
    export type ZnMenuSelectEvent = CustomEvent<{
        value: string;
        element: HTMLElement;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-menu-select': ZnMenuSelectEvent;
        }
    }
}
declare module "components/navbar/navbar.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import { Store } from "internal/storage";
    import ZincElement from "internal/zinc-element";
    import ZnDropdown from "components/dropdown/index";
    import ZnTooltip from "components/tooltip/index";
    interface NavItem {
        title?: string;
        icon?: string;
        iconSize?: number;
        iconColor?: string;
        label?: string;
        /** A selector whose matches are counted, or the count itself, such as a total from the server. Counts of 100 or more show condensed (99+, 1k+, 10k+…), and exactly in the tab's tooltip. */
        count?: string | number;
        /** Colours the count while it is above 0, such as `error` for a count of things overdue. A count of 0 is muted. */
        countColor?: 'error' | 'warning' | 'success' | 'info' | 'grey';
        active?: boolean;
        path?: string | null;
        tab?: string;
    }
    /**
     * @summary Navbars show a row of tabs for switching between views, with optional counts, icons and expanding actions.
     * @documentation https://zinc.style/components/navbar
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-dropdown
     *
     *
     * @slot expand - Expanding action panels rendered alongside the navbar items.
     * @slot bottom - Content rendered below the navbar row (e.g. chips, filters).
     *
     * @csspart count - The count badge of a navigation item with a `count`.
     * @csspart navbar-item-body - A navigation item's icon, title and count, filled on hover by
     *   `--zn-navbar-tab-body-hover-background`.
     * @csspart indicator - The active-tab indicator that slides between tabs. Exposes
     *   `--zn-navbar-indicator-top` / `--zn-navbar-indicator-height` (the active tab's box) for styles that fill the tab.
     *
     * @cssproperty --zn-navbar-tab-body-hover-background - Fills a hovered tab's icon, title and count (default transparent).
     * @cssproperty --zn-navbar-tab-indicator-slide - `1` shows the sliding indicator in place of each tab's own line.
     * @cssproperty --zn-navbar-tab-indicator-duration - Duration of the indicator's leading edge (default 300ms).
     * @cssproperty --zn-navbar-tab-indicator-easing - Easing of both indicator edges.
     * @cssproperty --zn-navbar-tab-indicator-trail-duration - Duration of the trailing edge; longer than the lead stretches the indicator.
     * @cssproperty --zn-navbar-tab-indicator-trail-easing - Easing of the trailing edge; defaults to `--zn-navbar-tab-indicator-easing`.
     * @cssproperty --zn-navbar-tab-indicator-trail-delay - Delay before the trailing edge follows (default 0ms).
     * @cssproperty --zn-navbar-tab-indicator-delay - Delay before the indicator starts to move (default 0ms).
     * @cssproperty --zn-navbar-tab-indicator-squash - Vertical scale the indicator squishes to before it travels (default 1, off).
     */
    export default class ZnNavbar extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-dropdown': typeof ZnDropdown;
            'zn-tooltip': typeof ZnTooltip;
        };
        navigation: NavItem[];
        /** Stretches the tabs to share the navbar's full width equally. */
        fullWidth: boolean;
        /**
         * Tight tabs for a narrow column of icon tabs: little padding around each, and a rounded fill around a hovered tab's
         * icon and count that spans its cell. Pair with `full-width`.
         */
        compact: boolean;
        iconBar: boolean;
        slim: boolean;
        border: boolean;
        hideOne: boolean;
        flush: boolean;
        gutter: boolean;
        /** Draws the tabs as a segmented control: a grey track with a pill that slides to the active tab. */
        pill: boolean;
        /** With `pill`, `small` draws a shorter track to sit with small controls, such as above a form field. */
        size: 'small' | 'medium';
        /** The id of a zn-tabs elsewhere on the page that this navbar's tabs switch, such as one below a page header. */
        tabs: string;
        stacked: boolean;
        dropdown: never[];
        noPad: false;
        manualAddItems: boolean;
        isolated: boolean;
        color: string;
        /** How item counts show: `badge`, a pill after the title, or `inline`, plain text after a separator (`Unread · 6`). */
        countStyle: 'badge' | 'inline';
        /** Shows a count of 0 rather than hiding the badge when a `count` selector matches nothing. */
        showZeroCounts: boolean;
        masterId: string;
        storeKey: string;
        storeTtl: number;
        localStorage: boolean;
        private _preItems;
        private _postItems;
        private _appended;
        private _expanding;
        private _openedTabs;
        private readonly _itemsObserver;
        private readonly _activeObserver;
        private _navItems;
        private _strip;
        private _more;
        private _indicator;
        private _indicatorFrame;
        private _indicatorTab;
        private _indicatorTarget;
        private _expandable;
        private readonly _lightDomClones;
        /** Matches for each navigation item's `count` selector, by item index; undefined for items without one. */
        private _counts;
        private _countObserver;
        private _countRoots;
        private _countFrame;
        private _expandableMargin;
        private _resizeFrame;
        private _resizeController;
        protected _store: Store;
        appendItem(item: Element): void;
        private _cloneLightItem;
        private _syncLightDomItems;
        addExpandingAction(action: Element): void;
        constructor();
        private _mirrorLightItemActive;
        private _mirrorLightItemContent;
        private readonly _expandingActionObserver;
        private _scheduleResize;
        private _scheduleIndicatorSync;
        /** Moves the shared active-tab indicator under the active tab. */
        private _syncIndicator;
        private _observeExpandingAction;
        private _adoptNewLightItems;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private _countScope;
        private _isOwn;
        private _scheduleCount;
        private _updateCounts;
        private _setCounts;
        private _updateVisibility;
        itemCount(): number;
        private _resolveAvailableWidth;
        private _syncLastVisibleItem;
        private _getExpandableWidth;
        handleResize: () => void;
        /** Moves the tabs that don't fit the strip into the More menu, from the first that overflows onwards. */
        private _collapseOverflow;
        /** Fills the More menu from the collapsed tabs as it opens, so labels, counts and the active tab are current. */
        private _fillMoreMenu;
        private _openMore;
        addItem(item: Element, persist?: boolean): void;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        private _loadStoredTabs;
        private _saveTabToStorage;
        private handleClick;
        private handleKeyDown;
        protected updated(_changedProperties: PropertyValues): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/navbar/index" {
    import ZnNavbar from "components/navbar/navbar.component";
    export * from "components/navbar/navbar.component";
    export default ZnNavbar;
    global {
        interface HTMLElementTagNameMap {
            'zn-navbar': ZnNavbar;
        }
    }
}
declare module "components/radio/radio.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnIcon from "components/icon/index";
    import type { SelectionCardControlPosition, SelectionCardImagePosition } from "internal/selection-card";
    import type { ZincFormControl } from "internal/zinc-element";
    /**
     * @summary Radios let users pick a single option from a group.
     * @documentation https://zinc.style/components/radio
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     *
     * @slot - The radio's label.
     * @slot image - Replaces the built-in image used by contained radios.
     * @slot description - A description of the radio's label. Serves as help text for a radio item. Alternatively, you can use the `description` attribute.
     * @slot selected-content - Use to nest rich content (like an input) inside a selected radio item. Use only with the contained style.
     *
     * @event zn-blur - Emitted when the radio loses focus.
     * @event zn-change - Emitted when the checked state changes.
     * @event zn-focus - Emitted when the radio gains focus.
     * @event zn-input - Emitted when the radio receives input.
     * @event zn-invalid - Emitted when the form control has been checked for validity and its constraints aren't satisfied.
     *
     * @csspart base - The component's base wrapper.
     * @csspart control - The square container that wraps the radio's checked state.
     * @csspart control--checked - Matches the control part when the radio is checked.
     * @csspart checked-icon - The checked dot, a `<span>` element.
     * @csspart image-container - The wrapper around the built-in image or image slot.
     * @csspart image - The built-in image.
     * @csspart card-title - The title inside a selection card.
     * @csspart label - The container that wraps the radio's label.
     * @csspart description - The container that wraps the radio's description.
     * @csspart selected-content - The container that wraps optional content that appears when a radio is checked.
     *
     * @cssproperty --zn-selection-card-image-width - Width of the built-in card image.
     * @cssproperty --zn-selection-card-image-height - Height of the built-in card image.
     * @cssproperty --zn-selection-card-min-height - Minimum height of a contained radio with an image.
     * @cssproperty --zn-selection-card-content-min-width - Width the card text keeps before it wraps below the image.
     * @cssproperty --zn-selection-card-title-font-size - Font size of a selection card title.
     * @cssproperty --zn-selection-card-padding - Equal inset around the contents of a selection card.
     * @cssproperty --zn-selection-card-gap - Space between the image, title, and indicator gutter.
     * @cssproperty --zn-selection-card-control-offset - Distance between a positioned control and the card edge.
     * @cssproperty --zn-selection-card-border-radius - Corner radius of a contained container.
     */
    export default class ZnRadio extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
        };
        private readonly formControlController;
        private readonly hasSlotController;
        input: HTMLInputElement;
        control: HTMLElement;
        private readonly pointerIntent;
        private hasFocus;
        title: string;
        /** The name of the radio, submitted as a name/value pair with form data. */
        name: string;
        /** The current value of the radio, submitted as a name/value pair with form data. */
        value: string;
        /** Title rendered inside the card. The default slot takes precedence when provided. */
        cardTitle: string;
        /** The radio's size. */
        size: 'small' | 'medium' | 'large';
        /** Disables the radio. */
        disabled: boolean;
        /** Draws the radio in a checked state. */
        checked: boolean;
        /** Draws a container around the radio. */
        contained: boolean;
        /** Squares off the corners of the container drawn by `contained`, which is rounded by default. */
        square: boolean;
        /** Centres the text of a contained radio that has no image or `card-title`. */
        centered: boolean;
        /** URL for the image shown in a contained radio. */
        src: string;
        /** Accessible text for the built-in image. Leave empty when the image is decorative. */
        imageAlt: string;
        /** Places the image above, beside, or below the radio's text. Requires `contained`. */
        imagePosition: SelectionCardImagePosition;
        /**
         * Places the radio indicator within a contained card. A contained radio without an image or `card-title` hides it
         * at `start`, as does `none`. Requires `contained`.
         */
        controlPosition: SelectionCardControlPosition;
        /** Applies styles relevant to radios in a horizontal layout. */
        horizontal: boolean;
        /** Draws the radio as one segment of a scale. Set by a radio group with `scale`. */
        scale: boolean;
        /** Fills a scale segment, as one at or before the group's checked radio. Set by a radio group with `scale`. */
        filled: boolean;
        /** Draws the radio as one segment of a segmented control. Set by a radio group with `segmented`. */
        segmented: boolean;
        /** Draws the radio as a menu row, ticked at the end when checked. Set by a radio group with `menu`. */
        menu: boolean;
        /** Whether Tab stops on the radio. A radio group keeps only one of its radios tabbable. */
        tabbable: boolean;
        /** The default value of the form control. Primarily used for resetting the form control. */
        defaultChecked: boolean;
        /**
         * By default, form controls are associated with the nearest containing `<form>` element. This attribute allows you
         * to place the form control outside a form and associate it with the form that has this `id`. The form must be in
         * the same document or shadow root for this to work.
         */
        form: string;
        /** Makes the radio a required field. */
        required: boolean;
        /** The radio's help text. If you need to display HTML, use the `description` slot instead. */
        description: string;
        label: string;
        labelTooltip: string;
        /** Gets the validity state object */
        get validity(): ValidityState;
        /** Gets the validation message */
        get validationMessage(): string;
        firstUpdated(): void;
        private handleClick;
        /** Each input sits in its own shadow root, so the browser can't group same-named radios outside a radio group. */
        private uncheckNamedSiblings;
        private handleBlur;
        private handleInput;
        private handleInvalid;
        private handleFocus;
        private handleSelectedContentClick;
        handleDisabledChange(): void;
        handleStateChange(): Promise<void>;
        /** Simulates a click on the radio. */
        click(): void;
        /** Sets focus on the radio. */
        focus(options?: FocusOptions): void;
        /** Removes focus from the radio. */
        blur(): void;
        /** Checks for validity but does not show a validation message. Returns `true` when valid and `false` when invalid. */
        checkValidity(): boolean;
        /** Gets the associated form, if one exists. */
        getForm(): HTMLFormElement | null;
        /** Checks for validity and shows the browser's validation message if the control is invalid. */
        reportValidity(): boolean;
        /**
         * Sets a custom validation message. The value provided will be shown to the user when the form is submitted. To clear
         * the custom validation message, call this method with an empty string.
         */
        setCustomValidity(message: string): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/radio/index" {
    import ZnRadio from "components/radio/radio.component";
    export * from "components/radio/radio.component";
    export default ZnRadio;
    global {
        interface HTMLElementTagNameMap {
            'zn-radio': ZnRadio;
        }
    }
}
declare module "components/radio-group/radio-group.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import { FormControlController } from "internal/form";
    import ZincElement from "internal/zinc-element";
    import type { ZincFormControl } from "internal/zinc-element";
    /**
     * @summary Radio groups combine radios into a single form control.
     * @documentation https://zinc.style/components/radio-group
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     *
     * @cssproperty --zn-radio-group-column-width - Minimum column width used by the horizontal contained grid, or the card basis when `wrap` is set.
     */
    export default class ZnRadioGroup extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        protected readonly formControlController: FormControlController;
        private readonly hasSlotController;
        private customValidityMessage;
        private validationTimeout;
        defaultSlot: HTMLSlotElement;
        validationInput: HTMLInputElement;
        segmentIndicator: HTMLElement | null;
        private _segmentTarget;
        private _segmentFrame;
        private _segmentResize;
        private errorMessage;
        defaultValue: string;
        /**
         * The radio group's label. Required for proper accessibility. If you need to display HTML, use the `label` slot
         * instead.
         */
        label: string;
        /** Text that appears in a tooltip next to the label. If you need to display HTML in the tooltip, use the `label-tooltip` slot instead. */
        labelTooltip: string;
        /** The radio groups' help text. If you need to display HTML, use the `help-text` slot instead. */
        helpText: string;
        /** The name of the radio group, submitted as a name/value pair with form data. */
        name: string;
        /** The current value of the radio group, submitted as a name/value pair with form data. */
        value: string;
        /** The radio group's size. This size will be applied to all child radios */
        size: 'small' | 'medium' | 'large';
        /** The radio group's orientation. Changes the group's layout from the default (vertical) to horizontal. */
        horizontal: boolean;
        /** The radio group's style. Changes the group's style from the default (plain) style to the 'contained' style. This style will be applied to all child radios. */
        contained: boolean;
        /** Squares off the corners of every contained radio in the group, which are rounded by default. */
        square: boolean;
        /** Centres the text of every contained radio in the group. */
        centered: boolean;
        /**
         * Lays horizontal contained radios out as a wrapping row instead of an equal-width grid, so each one sizes from
         * `--zn-radio-group-column-width` (set it to `auto` to size from content) and wraps onto a new line when needed.
         */
        wrap: boolean;
        /**
         * Lays the radios out as a segmented scale, in document order, filling every segment up to the checked one. Suits
         * ordered answers such as 1 to 10, and unlike a range input it has no value until one is picked.
         */
        scale: boolean;
        /**
         * Lays the radios out as a segmented control: one row of label-width segments on a track, the checked one raised.
         * Suits a short set of exclusive options, such as a view or a mode.
         */
        segmented: boolean;
        /** Lays the radios out as menu rows, the checked one ticked at the end. Suits a choice inside a `panel` dropdown; `--zn-radio-menu-inset` sets the rows' inset. */
        menu: boolean;
        /**
         * By default, form controls are associated with the nearest containing `<form>` element. This attribute allows you
         * to place the form control outside a form and associate it with the form that has this `id`. The form must be in
         * the same document or shadow root for this to work.
         */
        form: string;
        /** Ensures a child radio is checked before allowing the containing form to submit. */
        required: boolean;
        get validity(): ValidityState;
        /** Gets the validation message */
        get validationMessage(): string;
        connectedCallback(): void;
        disconnectedCallback(): void;
        protected updated(changed: PropertyValues): void;
        /** Slides the segmented control's shared pill onto the checked radio, as pill tabs move theirs. */
        private syncSegment;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        private getAllRadios;
        private handleRadioClick;
        private handleKeyDown;
        private handleLabelClick;
        private handleInvalid;
        private syncRadioElements;
        /** Keeps one Tab stop for the group, on the checked radio or else the first enabled one; arrows move between them. */
        private syncTabStops;
        private syncScale;
        private syncRadios;
        private updateCheckedRadio;
        handleSizeChange(): void;
        handleScaleChange(): void;
        handleValueChange(): void;
        /** Checks for validity but does not show a validation message. Returns `true` when valid and `false` when invalid. */
        checkValidity(): boolean;
        /** Gets the associated form, if one exists. */
        getForm(): HTMLFormElement | null;
        /** Checks for validity and shows the browser's validation message if the control is invalid. */
        reportValidity(): boolean;
        /** Sets a custom validation message. Pass an empty string to restore validity. */
        setCustomValidity(message?: string): void;
        focus(options?: FocusOptions): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/radio-group/index" {
    import ZnRadioGroup from "components/radio-group/radio-group.component";
    export * from "components/radio-group/radio-group.component";
    export default ZnRadioGroup;
    global {
        interface HTMLElementTagNameMap {
            'zn-radio-group': ZnRadioGroup;
        }
    }
}
declare module "components/chart-switcher/chart-switcher.component" {
    import { type CSSResultGroup } from 'lit';
    import { OverlayScrollbarController } from "internal/overlay-scrollbar";
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    import ZnDropdown from "components/dropdown/index";
    import ZnIcon from "components/icon/index";
    import ZnMenu from "components/menu/index";
    import ZnMenuItem from "components/menu-item/index";
    import ZnMenuLabel from "components/menu-label/index";
    import ZnNavbar from "components/navbar/index";
    import ZnPanel from "components/panel/index";
    import ZnRadio from "components/radio/index";
    import ZnRadioGroup from "components/radio-group/index";
    /**
     * @summary Shows one chart at a time from a set, picked by metric and by what the metric is broken down by, or the
     * chart's data as a table.
     * @documentation https://zinc.style/components/chart-switcher
     * @status experimental
     * @since 2.0
     *
     * @dependency zn-button
     * @dependency zn-dropdown
     * @dependency zn-icon
     * @dependency zn-menu
     * @dependency zn-menu-item
     * @dependency zn-menu-label
     * @dependency zn-navbar
     * @dependency zn-panel
     * @dependency zn-radio
     * @dependency zn-radio-group
     *
     * @slot - The charts. Each sets a `metric`, plus `by` when its metric is offered with more than one breakdown.
     *
     * @csspart base - The panel holding the controls and charts.
     */
    export default class ZnChartSwitcher extends ZincElement {
        static styles: CSSResultGroup;
        protected readonly tableScrollbar: OverlayScrollbarController;
        static dependencies: {
            'zn-button': typeof ZnButton;
            'zn-dropdown': typeof ZnDropdown;
            'zn-icon': typeof ZnIcon;
            'zn-menu': typeof ZnMenu;
            'zn-menu-item': typeof ZnMenuItem;
            'zn-menu-label': typeof ZnMenuLabel;
            'zn-navbar': typeof ZnNavbar;
            'zn-panel': typeof ZnPanel;
            'zn-radio': typeof ZnRadio;
            'zn-radio-group': typeof ZnRadioGroup;
        };
        caption: string;
        /** Muted text beside the caption, such as the period the charts cover. */
        description: string;
        /** The metric shown, and the default before a stored choice exists. Falls back to the first chart's metric. */
        metric: string;
        /** The breakdown shown, kept across metrics that offer it. Falls back to the metric's first breakdown. */
        by: string;
        /** Remembers the chosen metric and breakdown under this key, so they survive the switcher being re-rendered. */
        storeKey: string;
        localStorage: boolean;
        private charts;
        /** Shows the chart on show as a table of its values, for reading exact figures without hovering. */
        private asTable;
        /** Swaps the metric and breakdown controls for one menu when they don't fit the header. */
        private collapsed;
        private store?;
        private fitFrame;
        constructor();
        private alignHeader;
        private scheduleFit;
        private fitControls;
        disconnectedCallback(): void;
        connectedCallback(): void;
        private collectCharts;
        private metrics;
        private breakdowns;
        private select;
        /** The metric and breakdown on show, after falling back from choices no chart offers. */
        private current;
        protected updated(): void;
        private renderTable;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/chart-switcher/index" {
    import ZnChartSwitcher from "components/chart-switcher/chart-switcher.component";
    export * from "components/chart-switcher/chart-switcher.component";
    export default ZnChartSwitcher;
    global {
        interface HTMLElementTagNameMap {
            'zn-chart-switcher': ZnChartSwitcher;
        }
    }
}
declare module "components/header/header.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Headers show a page title with breadcrumbs, a back link, an icon and navigation.
     * @documentation https://zinc.style/components/header
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     *
     * @csspart base - The component's base wrapper.
     * @csspart header-right - The container that wraps the actions slot.
     */
    export default class ZnHeader extends ZincElement {
        static styles: CSSResultGroup;
        private readonly hasSlotController;
        fullLocation: string;
        entityId: string;
        entityIdShow: boolean;
        transparent: boolean;
        caption: string;
        /** A line of muted text under the caption. */
        description: string;
        /** Sets the description beside the caption rather than under it, e.g. a row count. */
        inlineDescription: boolean;
        icon: string;
        navigation: never[];
        fullWidth: boolean;
        previousPath: string;
        previousTarget: string;
        hideBreadcrumb: boolean;
        private navbar;
        connectedCallback(): void;
        disconnectedCallback(): void;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        handleAltPress: () => void;
        handleAltUp: () => void;
        updateNav(): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/header/index" {
    import ZnHeader from "components/header/header.component";
    export * from "components/header/header.component";
    export default ZnHeader;
    global {
        interface HTMLElementTagNameMap {
            'zn-header': ZnHeader;
        }
    }
}
declare module "components/tabs/tabs-navigation" {
    export const TAB_STORE_PREFIX = "zntab:";
    /** Scopes a store key to the current location, so each page keeps its own tab. */
    export function locationScopedKey(key: string): string;
    /**
     * Ends the visits to every location other than the one on screen, discarding
     * the tabs they were left showing. Called whenever the location may have
     * changed, so the only tabs ever remembered are the current page's.
     */
    export function endVisitsToOtherLocations(): void;
    /**
     * Whether the current location was reached in a way that should replay the tab
     * it was last left on: a reload, or a history traversal. A fresh navigation -
     * including a client side one to a location visited earlier - returns false.
     */
    export function isRestorableLocation(): boolean;
    /** The tab the current history entry was left showing, if it recorded one for the visit under way. */
    export function getHistoryTab(key: string): string | null;
    /** Adds a history entry for a tab change, making it its own Back step. */
    export function pushHistoryTab(key: string, tab: string): void;
    /** Records the tab on the current entry without adding a Back step. */
    export function replaceHistoryTab(key: string, tab: string): void;
}
declare module "utilities/md5" {
    export function md5(string: string): string;
}
declare module "internal/hover-intent" {
    /** How long the pointer must rest on an element before hover preloading starts. */
    export const HOVER_INTENT_DELAY = 150;
    /**
     * Calls `callback` once the pointer has rested on `element` for `delay` ms. Preloads hang off this
     * so sweeping across a row of tabs doesn't fetch and render every panel on the way past.
     */
    export function onHoverIntent(element: HTMLElement, callback: () => void, delay?: number): void;
}
declare module "internal/input-modality" {
    /** Whether the latest user input was a pointer press inside `within`, made within the last `withinMs`. */
    export function pointerInitiated(within: Element, withinMs?: number): boolean;
}
declare module "components/tabs/tabs.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import { OverlayScrollbarController } from "internal/overlay-scrollbar";
    import { Store } from "internal/storage";
    import ZincElement from "internal/zinc-element";
    export const tabContainerSelector = "zn-tabs, zn-page, zn-page-nav, zn-navbar[tabs]";
    /**
     * @summary Tabs organize content into separate views that users switch between.
     * @documentation https://zinc.style/components/tabs
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     */
    export default class ZnTabs extends ZincElement {
        static styles: CSSResultGroup;
        protected readonly contentScrollbar: OverlayScrollbarController;
        masterId: string;
        defaultUri: string;
        _current: string;
        private _hasSelected;
        _split: number;
        _splitMin: number;
        _splitMinSecondary: number;
        _splitMax: number;
        primaryCaption: string;
        secondaryCaption: string;
        noPrefetch: boolean;
        noCache: boolean;
        /** Seconds a uri tab's panel may go unshown before it is unloaded, loading afresh when next opened. 0 keeps them all. */
        panelTtl: number;
        localStorage: boolean;
        storeKey: string;
        storeTtl: number;
        padded: boolean;
        /**
         * With `store-key`, opens a tab that has appeared since the page was last shown, such as one for an item just
         * added, in place of the remembered tab.
         */
        selectAdded: boolean;
        /** Spaces a left or right slot from the content, for side navigation laid out as its own card. */
        gap: boolean;
        fetchStyle: string;
        fullWidth: boolean;
        paddedRight: boolean;
        monitor: string;
        caption: string;
        description: string;
        protected preload: boolean;
        protected _store: Store;
        protected _activeClicks: number;
        private _panel;
        private _panels;
        private _activeTab;
        private _tabs;
        private _actions;
        private _knownUri;
        private _defaultTab;
        private _panelLastShown;
        private _panelUnloadTimer;
        private readonly hasSlotController;
        private readonly _domObserver;
        private readonly _monitorObserver;
        constructor();
        connectedCallback(): Promise<void>;
        disconnectedCallback(): void;
        monitorDom(): void;
        /** The key the active tab is persisted under. Null disables persistence. */
        protected getTabStoreKey(): string | null;
        protected getStoredTab(): string | null;
        protected storeActiveTab(tabName: string): void;
        protected restoreStoredTab(stored: string): void;
        /**
         * The tabs present now that were not when the page was last shown, oldest first, remembering the current set for
         * next time. Empty without `select-added`, or on the first showing.
         */
        private takeAddedTabs;
        /** Activates the tab the container starts on, ignoring any stored selection. */
        protected activateDefaultTab(): void;
        private readonly handlePopState;
        private pushTabHistory;
        private getUriForTabId;
        _addPanel(panel: HTMLElement): void;
        _addTab(tab: HTMLElement): void;
        private readonly _handleTabKeyDown;
        reRegisterTabs: () => void;
        firstUpdated(_changedProperties: PropertyValues): void;
        switchTab(inc: number): void;
        nextTab(): void;
        previousTab(): void;
        _prepareTab(tabId: string): void;
        _uriToId(tabUri: string): string;
        _createUriPanel(tabEle: Element, tabUri: string, tabId: string): HTMLDivElement;
        _handleClick(event: PointerEvent): void;
        fetchUriTab(target: HTMLElement): void;
        clickTab(target: HTMLElement, refresh: boolean, pushHistory?: boolean): void;
        getRefTab(target: HTMLElement): string | null;
        setActiveTab(tabName: string, store: boolean, refresh: boolean, refTab?: string | null, pushHistory?: boolean): void;
        _setTabEleActive(ele: Element, active: boolean): void;
        selectTab(tabName: string, refresh: boolean): boolean;
        private _enterPanel;
        getActiveTab(): Element[];
        observerDom(): void;
        /** Unloads every uri tab panel left unshown for longer than `panel-ttl`. */
        unloadIdlePanels(now?: number): void;
        /** Drops a uri tab's panel while keeping its tab, which loads the panel afresh when next opened. */
        unloadPanel(tabId: string): void;
        removeTabAndPanel(tabId: string): void;
        /** Navbars elsewhere in this container's root that drive it through `tabs="<this id>"`. */
        private _linkedNavbars;
        _registerTabs: () => void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/expanding-action/expanding-action.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Expanding actions are icon buttons that reveal content in a dropdown panel or inline, optionally loaded from a URL.
     * @documentation https://zinc.style/components/expanding-action
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     */
    export default class ZnExpandingAction extends ZincElement {
        static styles: CSSResultGroup;
        icon: string;
        method: 'drop' | 'fill';
        contextUri: string;
        count: string;
        color: string;
        prefetch: boolean;
        basis: string;
        maxHeight: string;
        open: boolean;
        masterId: string;
        fetchStyle: string;
        noPrefetch: boolean;
        private _panel;
        private _panels;
        private _knownUri;
        private _actions;
        private _preload;
        private _metaObserved;
        private _fillHadFocus;
        private readonly _countObserver;
        private readonly _colorObserver;
        constructor();
        connectedCallback(): Promise<void>;
        firstUpdated(_changedProperties: PropertyValues): void;
        _observeMetaData(): void;
        _registerActions(): void;
        _addAction(action: HTMLElement): void;
        _uriToId(actionUri: string): string;
        _handleClick(event: PointerEvent): void;
        _createUriPanel(actionEle: Element, actionUri: string, actionId: string): HTMLDivElement;
        fetchUri(target: HTMLElement): void;
        fetchContextHeaders(): Promise<void>;
        clickAction(target: HTMLElement): void;
        handleIconClicked: () => void;
        handleIconCloseClicked: () => void;
        protected willUpdate(changed: PropertyValues<this>): void;
        protected updated(changed: PropertyValues<this>): void;
        private _handleFillKeyDown;
        render(): import("lit-html").TemplateResult<1>;
        protected renderDropdown(): import("lit-html").TemplateResult<1>;
        protected renderFill(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/expanding-action/index" {
    import ZnExpandingAction from "components/expanding-action/expanding-action.component";
    export * from "components/expanding-action/expanding-action.component";
    export default ZnExpandingAction;
    global {
        interface HTMLElementTagNameMap {
            'zn-expanding-action': ZnExpandingAction;
        }
    }
}
declare module "components/tab/tab.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Defines a tab panel for use inside zn-page.
     * @documentation https://zinc.style/components/tab
     * @status experimental
     * @since 1.0
     *
     * @slot - The tab panel content.
     */
    export default class ZnTab extends ZincElement {
        static styles: CSSResultGroup;
        caption: string;
        icon: string;
        priority: number;
        uri: string;
        /** When present, zn-page opens this tab on load instead of the first tab. */
        selected: boolean;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/tab/index" {
    import ZnTab from "components/tab/tab.component";
    export * from "components/tab/tab.component";
    export default ZnTab;
    global {
        interface HTMLElementTagNameMap {
            'zn-tab': ZnTab;
        }
    }
}
declare module "components/tabs/index" {
    import ZnTabs from "components/tabs/tabs.component";
    export * from "components/tabs/tabs.component";
    export default ZnTabs;
    global {
        interface HTMLElementTagNameMap {
            'zn-tabs': ZnTabs;
        }
    }
}
declare module "components/page/page.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZnButton from "components/button/index";
    import ZnCopyButton from "components/copy-button/index";
    import ZnExpandingAction from "components/expanding-action/index";
    import ZnIcon from "components/icon/index";
    import ZnNavbar from "components/navbar/index";
    import ZnTab from "components/tab/index";
    import ZnTabs from "components/tabs/index";
    /**
     * @summary Combines a page header with tab navigation and tab panels.
     * @documentation https://zinc.style/components/page
     * @status experimental
     * @since 1.0
     *
     * @slot - Page content. Use zn-tab for named tabs; without any, the content is shown as the page's only view. A zn-tab
     *   holding zn-tabs shows them as a second tab set, drawn as pills. Use header-action/header-actions for header actions.
     *   Clicking an element in the content with `tab="<tab id>"` opens that tab.
     * @slot caption-badges - Badges shown beside the caption, wrapping onto the next line as one group.
     * @slot description - Rich subtitle/description content. Falls back to the `summary` attribute when empty.
     * @slot bottom - Content rendered below the navbar row (e.g. chips, filters). Forwarded to the navbar's bottom slot.
     * @slot footer - Actions pinned below the content, such as a form's `zn-form-actions`. In a modal page it takes the
     *   dialog footer's styling.
     *
     * @csspart footer - The footer wrapping the footer slot.
     */
    export default class ZnPage extends ZnTabs {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-button': typeof ZnButton;
            'zn-copy-button': typeof ZnCopyButton;
            'zn-expanding-action': typeof ZnExpandingAction;
            'zn-icon': typeof ZnIcon;
            'zn-navbar': typeof ZnNavbar;
            'zn-tab': typeof ZnTab;
        };
        private readonly pageSlotController;
        caption: string;
        entityId: string;
        entityIdShow: boolean;
        fullLocation: string;
        modal: boolean;
        nested: boolean;
        /** Fits the content to the height under the header instead of scrolling the page, for content that scrolls itself. */
        fill: boolean;
        /**
         * The tab design: `tabs` (the default), `pills` for a second tab set below a main tab bar, shown without the page
         * header, or `sidebar` when the tabs are shown outside the page, which hides the tab bar unless it has bottom content.
         */
        navigationStyle: 'tabs' | 'pills' | 'sidebar' | undefined;
        primary: boolean;
        previousPath: string;
        previousTarget: string;
        summary: string;
        private scrolled;
        private tabDefinitions;
        private hasExpandingActions;
        private actionObserver;
        private tabObserver;
        private pageHistoryKey;
        connectedCallback(): Promise<void>;
        disconnectedCallback(): void;
        private handleAltPress;
        private handleAltUp;
        private breadcrumbSeparatorIcon;
        private breadcrumbSeparatorSize;
        private syncBreadcrumbSeparators;
        private handleBreadcrumbSlotChange;
        _registerTabs: () => void;
        firstUpdated(changedProperties: PropertyValues): void;
        private getOwnExpandingActions;
        private getNavbar;
        private refreshExpandingActionsState;
        private syncExpandingActionsToNavbar;
        private prepareTabs;
        private groupInnerTabs;
        private renderTabCaption;
        private parsePriority;
        private compareTabs;
        private captionToId;
        private uniqueId;
        private handlePageScroll;
        updated(changedProperties: PropertyValues): void;
        private handleContentTabClick;
        private openUriTab;
        private handleNavigationSelect;
        private getNavigationItemPage;
        private activateTab;
        private activateInitialPageTab;
        protected getTabStoreKey(): string;
        protected activateDefaultTab(): void;
        private getPageHistoryKey;
        private activateTabDefinition;
        private findNavItemForUri;
        private registerPagePanels;
        private registerPageNavigationTabs;
        private syncNavigationActive;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/page/index" {
    import ZnPage from "components/page/page.component";
    export * from "components/page/page.component";
    export default ZnPage;
    global {
        interface HTMLElementTagNameMap {
            'zn-page': ZnPage;
        }
    }
}
declare module "components/icon-picker/brand-icons" {
    export const brandIcons: string[];
}
declare module "components/icon-picker/line-icons" {
    export const lineIcons: string[];
}
declare module "components/icon-picker/lucide-icons" {
    export const lucideIcons: string[];
}
declare module "components/icon-picker/material-icons" {
    export const materialIcons: string[];
    export const material_outlinedIcons: string[];
    export const material_roundIcons: string[];
    export const material_sharpIcons: string[];
    export const material_two_toneIcons: string[];
    export const material_symbols_outlinedIcons: string[];
}
declare module "components/icon-picker/icon-picker.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    import ZnDialog from "components/dialog/index";
    import ZnIcon from "components/icon/index";
    import ZnInput from "components/input/index";
    import ZnOption from "components/option/index";
    import ZnSelect from "components/select/index";
    import type { ZincFormControl } from "internal/zinc-element";
    export default class ZnIconPicker extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
            'zn-button': typeof ZnButton;
            'zn-dialog': typeof ZnDialog;
            'zn-input': typeof ZnInput;
            'zn-select': typeof ZnSelect;
            'zn-option': typeof ZnOption;
        };
        private readonly formControlController;
        name: string;
        icon: string;
        label: string;
        library: string;
        color: string;
        noColor: boolean;
        noLibrary: boolean;
        helpText: string;
        disabled: boolean;
        required: boolean;
        triggerSubmit: boolean;
        allowUpload: boolean;
        accept: string;
        form: string;
        defaultValue: string;
        private _dialogOpen;
        private _searchQuery;
        private _iconList;
        private _filteredIcons;
        private _gridFocusIcon;
        private _pendingIcon;
        private _pendingLibrary;
        private _pendingColor;
        private _pendingFile;
        private _pendingFileUrl;
        private _mode;
        private _file;
        private _fileUrl;
        private _dialog;
        private _fileInput;
        get value(): string;
        set value(val: string);
        /** The chosen file when the user uploaded an image instead of picking an icon. */
        get file(): File | null;
        /** True when the current value renders as an image (an uploaded file or a URL) rather than a library icon. */
        get isImageValue(): boolean;
        get validity(): ValidityState;
        get validationMessage(): string;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(_message: string): void;
        private static readonly freeInputLibraries;
        private isFreeInputLibrary;
        private getIconsForLibrary;
        private openDialog;
        private closeDialog;
        private handleConfirm;
        private handleCancel;
        private handleFileSelect;
        private discardPendingFile;
        private clearFile;
        disconnectedCallback(): void;
        private syncHiddenInputs;
        protected updated(changedProperties: PropertyValues): void;
        private handleSearchInput;
        private filterIcons;
        private handleIconSelect;
        private _gridTabStop;
        private _handleGridKeyDown;
        private handleLibraryChange;
        private handleColorInput;
        private handleFreeInput;
        private handleClear;
        private _handleTriggerClick;
        private _handleTriggerKeyDown;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/icon-picker/index" {
    import ZnIconPicker from "components/icon-picker/icon-picker.component";
    export * from "components/icon-picker/icon-picker.component";
    export default ZnIconPicker;
    global {
        interface HTMLElementTagNameMap {
            'zn-icon-picker': ZnIconPicker;
        }
    }
}
declare module "components/inline-edit/inline-edit.component" {
    import { type CSSResultGroup, type HTMLTemplateResult, type PropertyValues } from 'lit';
    import { type SlashMenuItem } from "components/slash-menu/index";
    import ZincElement from "internal/zinc-element";
    import ZnSelect from "components/select/index";
    import type { ZincFormControl } from "internal/zinc-element";
    import type ZnInput from "components/input/index";
    /**
     * @summary Inline edits let users change a value in place, switching between view and edit modes.
     * @documentation https://zinc.style/components/inline-edit
     * @status experimental
     * @since 1.0
     *
     * @slot - Default slot. When `input-type` is `select`, accepts `zn-option` elements to define select options. If provided, takes precedence over the `options` property.
     * @slot help-text - Text that describes how to use the input. Alternatively, you can use the `help-text` attribute.
     *
     * @cssproperty --zn-inline-edit-hover-background - The fill behind a field while hovered or focused.
     * @cssproperty --zn-inline-edit-bleed - How far the hover fill extends past the left edge of the value.
     * @cssproperty --zn-inline-edit-underline-color - The dotted underline marking an editable value at rest.
     */
    export default class ZnInlineEdit extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        private readonly formControlController;
        private readonly hasSlotController;
        private readonly conditionalController;
        value: string | string[];
        name: string;
        placeholder: string;
        editText: string;
        /**
         * A masked value (e.g. `j***@example.com`) shown in place of the input when not editing. Hovering reveals the
         * real value via an embedded `zn-reveal`. The real `value` is still what gets edited and submitted.
         */
        displayValue: string;
        /**
         * When set, the edit input starts empty instead of pre-filled with the current value. Cancelling restores the
         * original value. Useful with `display-value` when the real value shouldn't be pre-filled into the input.
         */
        clearOnEdit: boolean;
        conditional: string;
        /**
         * Ids or names of controls that must have a value before this one becomes
         * usable, comma separated.
         */
        requires: string;
        disabled: boolean;
        inline: boolean;
        padded: boolean;
        /** Edits a title in place: the value keeps the surrounding text's font and sizes to fit. */
        heading: boolean;
        size: 'small' | 'medium' | 'large';
        required: boolean;
        pattern: string;
        multiple: boolean;
        clearable: boolean;
        min: string | number;
        max: string | number;
        step: number | 'any';
        inputType: 'select' | 'text' | 'data-select' | 'number' | 'textarea';
        textareaRows: 1;
        /**
         * Quick insertions offered by the slash menu of a `text` or `textarea` input. Accepts a JSON array of items, or
         * the shorthand `Brand name={{BRAND_NAME}}, Support email={{SUPPORT_EMAIL}}`.
         */
        slashItems: SlashMenuItem[];
        /** Names of item sets registered with `registerSlashMenuPreset`, comma separated. */
        slashPreset: string;
        /** The characters that open the slash menu. */
        slashTrigger: string;
        /** The name the slash menu's list is announced by. */
        slashHeading: string;
        /** Hides the insertion keys normally shown against the slash menu's items. */
        slashHideKeys: boolean;
        /** Lists the slash menu items most recently chosen here above the rest, remembered under this key. */
        slashRecentKey: string;
        /** Resolves additional slash menu items each time the menu opens. JavaScript only. */
        slashItemsProvider?: (query: string) => SlashMenuItem[] | Promise<SlashMenuItem[]>;
        options: {
            [key: string]: string;
        };
        selectProvider: string;
        iconPosition: 'start' | 'end' | 'none';
        /**
         * The URL to fetch options from. When set , the component fetches JSON from this URL and renders the results as
         * options. The expected format is an array of objects with `key` and `value` properties:
         * `[{"key": "us", "value": "United States"}, ...]`
         * When not set, the component works exactly as before using slotted `<zn-option>` elements.
         * Only works with type select.
         */
        dataUri: string;
        /**
         * Context data to send as a header when fetching options from the URL specified by the `src` property.
         */
        contextData: string;
        /** Enables search/filtering on select inputs. */
        search: boolean;
        /**
         * Allows entering values that aren't in the options list on select inputs ("free text"). Setting this implies
         * `input-type="select"` (unless a data `provider` is used) and forwards the behavior to the inner `<zn-select>`.
         */
        freeText: boolean;
        /** The input's help text. If you need to display HTML, use the `help-text` slot instead. **/
        helpText: string;
        /** The text direction for the input (ltr or rtl) **/
        dir: 'ltr' | 'rtl' | 'auto';
        /**
         * Specifies what permission the browser has to provide assistance in filling out form field values. Refer to
         * [this page on MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete) for available values.
         */
        autocomplete: string;
        private hasFocus;
        private isEditing;
        private textScrolledToEnd;
        private _valueBeforeEdit;
        private _editStartValue;
        input: ZnInput | ZnSelect;
        defaultValue: string | string[];
        protected getUpdateComplete(): Promise<boolean>;
        get validity(): ValidityState;
        get validationMessage(): string;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(message: string): void;
        connectedCallback(): void;
        disconnectedCallback(): void;
        firstUpdated(): Promise<void>;
        protected willUpdate(changedProperties: PropertyValues): void;
        handleValueChange(): Promise<void>;
        private static measure?;
        private sizeHeading;
        handleIsEditingChange(): Promise<void>;
        private get textControl();
        updateTextScrolledToEnd: () => void;
        private startEditing;
        /** Leaves edit mode when nothing was changed; an edit in progress stays open. */
        private cancelIfUnchanged;
        mouseEventHandler: (e: MouseEvent) => void;
        handleFocusIn: () => void;
        handleFocusOut: () => void;
        private containsFocus;
        escKeyHandler: (e: KeyboardEvent) => void;
        submitKeyHandler: (e: KeyboardEvent) => void;
        captureMouseDown: (e: MouseEvent) => void;
        captureKeyDown: (e: KeyboardEvent) => void;
        handleEditClick: (e: MouseEvent) => void;
        handleSubmitClick: (e: MouseEvent) => void;
        handleCancelClick: (e: MouseEvent) => void;
        handleBlur: () => void;
        handleInput: (e: Event) => void;
        private moveSlottedOptionsToSelect;
        handleSlotChange: () => Promise<void>;
        protected render(): import("lit-html").TemplateResult<1>;
        protected _getTextAreaInput(): HTMLTemplateResult;
        protected _getTextInput(): HTMLTemplateResult;
        protected _getNumberInput(): HTMLTemplateResult;
        protected _getSelectInput(): HTMLTemplateResult;
        protected _getDataSelectInput(): HTMLTemplateResult;
    }
}
declare module "components/inline-edit/index" {
    import ZnInlineEdit from "components/inline-edit/inline-edit.component";
    export * from "components/inline-edit/inline-edit.component";
    export default ZnInlineEdit;
    global {
        interface HTMLElementTagNameMap {
            'zn-inline-edit': ZnInlineEdit;
        }
    }
}
declare module "components/pagination/pagination.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Pagination component for navigating through pages of content.
     * @documentation https://zinc.style/components/pagination
     * @status experimental
     * @since 1.0
     */
    export default class ZnPagination extends ZincElement {
        static styles: CSSResultGroup;
        limit: number;
        total: number;
        page: number;
        uri: string;
        protected _createLink(page: number): string;
        protected _calculatePages(): number;
        protected render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/pagination/index" {
    import ZnPagination from "components/pagination/pagination.component";
    export * from "components/pagination/pagination.component";
    export default ZnPagination;
    global {
        interface HTMLElementTagNameMap {
            'zn-pagination': ZnPagination;
        }
    }
}
declare module "components/vertical-stepper/vertical-stepper.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Vertical steppers display a sequence of steps in a vertical layout with descriptions and optional icons.
     * @documentation https://zinc.style/components/vertical-stepper
     * @status experimental
     * @since 1.0
     *
     * @property {boolean} last - When true, removes the connecting line below this step (use for the final step in a sequence).
     * @property {boolean} first - When true, indicates this is the first step in the sequence (affects visual styling).
     * @property {boolean} active - When true, highlights this step as the current active step in the process.
     * @property {string} description - A descriptive text explaining what happens in this step or its current status.
     * @property {string} caption - The main label/title for this step.
     * @property {string} type - Marker colour: neutral, primary, success, error, warning, info or ai (AI-generated steps only). Overrides `active`.
     * @property {boolean} selected - When true, rings the marker to show the step is picked.
     * @property {boolean} dashed - When true, draws the marker's border dashed, for a step that is not yet final.
     * @property {boolean} highlightLine - When true, colours the line below this step's marker, joining it to the next step.
     * @property {boolean} stacked - When true, puts the description on its own line below the caption. Steps with sub-steps, and the sub-steps themselves, stack automatically.
     * @property {string} size - `small` for dense sequences such as a log: smaller markers and text, tighter spacing, and the description set apart by space instead of a dash.
     *
     * @slot - Content below the caption and description, such as metadata or chips. Sub-steps wrapped in one element here render in a panel.
     * @slot icon - Optional slot for adding an icon or indicator before the step content.
     * @slot suffix - Inline content after the caption and description, such as status chips.
     * @slot actions - Controls aligned to the end of the step.
     *
     * @csspart vs - The main container for the vertical stepper.
     * @csspart vs__left - The left section containing the icon and connecting line.
     * @csspart vs__icon - The icon container.
     * @csspart vs__line - The vertical connecting line between steps.
     * @csspart vs__right - The right section containing caption and description text.
     * @csspart vs__caption - The caption/title text element.
     * @csspart vs__description - The description text element.
     * @csspart vs__content - The container for the default slot.
     * @csspart vs__actions - The container for the actions slot.
     */
    export default class ZnVerticalStepper extends ZincElement {
        static styles: CSSResultGroup;
        last: boolean;
        first: boolean;
        active: boolean;
        description: string;
        caption: string;
        type: 'neutral' | 'primary' | 'success' | 'error' | 'warning' | 'info' | 'ai';
        selected: boolean;
        dashed: boolean;
        highlightLine: boolean;
        stacked: boolean;
        size: 'small' | 'medium';
        private readonly hasSlotController;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/vertical-stepper/index" {
    import ZnVerticalStepper from "components/vertical-stepper/vertical-stepper.component";
    export * from "components/vertical-stepper/vertical-stepper.component";
    export default ZnVerticalStepper;
    global {
        interface HTMLElementTagNameMap {
            'zn-vertical-stepper': ZnVerticalStepper;
        }
    }
}
declare module "components/diff/diff.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary A side-by-side comparison of two versions of something, one column each, built from `zn-diff-row`s.
     * @documentation https://zinc.style/components/diff
     * @status experimental
     * @since 1.1
     *
     * @property {string} beforeCaption - The left column's heading, such as the older version.
     * @property {string} beforeDescription - A line under the left heading.
     * @property {string} afterCaption - The right column's heading, such as the newer version.
     * @property {string} afterDescription - A line under the right heading.
     *
     * @slot - The `zn-diff-row`s.
     * @slot before - Inline content after the left heading, such as a status badge.
     * @slot after - Inline content after the right heading, such as a status badge.
     *
     * @csspart base - The table.
     * @csspart head - The sticky row of column headings.
     *
     * @cssproperty --zn-diff-head-background - The heading row's background.
     * @cssproperty --zn-diff-sticky-top - How far from the top of its scroll container the heading row sticks.
     */
    export default class ZnDiff extends ZincElement {
        static styles: CSSResultGroup;
        beforeCaption: string;
        beforeDescription: string;
        afterCaption: string;
        afterDescription: string;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/diff/index" {
    import ZnDiff from "components/diff/diff.component";
    export * from "components/diff/diff.component";
    export default ZnDiff;
    global {
        interface HTMLElementTagNameMap {
            'zn-diff': ZnDiff;
        }
    }
}
declare module "components/diff-row/diff-row.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnBadge from "components/badge/index";
    /**
     * @summary One aligned row of a `zn-diff`: the same item in both versions, tinted by how it changed.
     * @documentation https://zinc.style/components/diff-row
     * @status experimental
     * @since 1.1
     *
     * @dependency zn-badge
     *
     * @property {string} caption - The item's name, shown in both columns.
     * @property {string} change - How the item changed: `changed`, `added` or `removed`. Unchanged when empty.
     * @property {boolean} heading - When true, the row is a heading spanning both columns, such as a section name.
     * @property {string} beforePlaceholder - Shown in the left column when the item was added.
     * @property {string} afterPlaceholder - Shown in the right column when the item was removed.
     *
     * @slot before - The item's details in the older version.
     * @slot after - The item's details in the newer version.
     *
     * @csspart row - The row.
     * @csspart before - The left cell.
     * @csspart after - The right cell.
     *
     * @cssproperty --zn-diff-row-border - The line below the row.
     */
    export default class ZnDiffRow extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-badge': typeof ZnBadge;
        };
        caption: string;
        change: '' | 'changed' | 'added' | 'removed';
        heading: boolean;
        beforePlaceholder: string;
        afterPlaceholder: string;
        private renderCell;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/diff-row/index" {
    import ZnDiffRow from "components/diff-row/diff-row.component";
    export * from "components/diff-row/diff-row.component";
    export default ZnDiffRow;
    global {
        interface HTMLElementTagNameMap {
            'zn-diff-row': ZnDiffRow;
        }
    }
}
declare module "components/timer/timer.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Timers show the time elapsed since a Unix timestamp, updating every second.
     * @documentation https://zinc.style/components/timer
     * @status experimental
     * @since 1.0
     */
    export default class ZnTimer extends ZincElement {
        static styles: CSSResultGroup;
        private timestamp;
        private _timerId;
        disconnectedCallback(): void;
        private _getLastMessage;
        render(): import("lit-html").TemplateResult<1>;
        private _getTimes;
    }
}
declare module "components/timer/index" {
    import ZnTimer from "components/timer/timer.component";
    export * from "components/timer/timer.component";
    export default ZnTimer;
    global {
        interface HTMLElementTagNameMap {
            'zn-timer': ZnTimer;
        }
    }
}
declare module "components/table/table.component" {
    import { type CSSResultGroup } from 'lit';
    import { OverlayScrollbarController } from "internal/overlay-scrollbar";
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Tables render rows from JSON data, with optional row actions and a fixed first column.
     * @documentation https://zinc.style/components/table
     * @status experimental
     * @since 1.0
     */
    export default class ZnTable extends ZincElement {
        static styles: CSSResultGroup;
        protected readonly tableScrollbar: OverlayScrollbarController;
        fixedFirst: boolean;
        hasActions: boolean;
        headless: boolean;
        allLeft: boolean;
        data: any;
        boolIcons: boolean;
        private columns;
        private columnDisplay;
        private wideColumn;
        private rows;
        private readonly resizeObserver;
        resizing(): void;
        connectedCallback(): void;
        tableHead(): import("lit-html").TemplateResult<1> | undefined;
        tableBody(): import("lit-html").TemplateResult<1>;
        private handleRowClick;
        columnContent(col: any): any;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/table/index" {
    import ZnTable from "components/table/table.component";
    export * from "components/table/table.component";
    export default ZnTable;
    global {
        interface HTMLElementTagNameMap {
            'zn-table': ZnTable;
        }
    }
}
declare module "components/pane/pane.component" {
    import { type CSSResultGroup } from 'lit';
    import { OverlayScrollbarController } from "internal/overlay-scrollbar";
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Panes are containers with an optional header that scroll their own overflowing content.
     * @documentation https://zinc.style/components/pane
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     */
    export default class ZnPane extends ZincElement {
        static styles: CSSResultGroup;
        flush: boolean;
        protected _header: HTMLElement | null;
        protected readonly _overlayScrollbar: OverlayScrollbarController;
        connectedCallback(): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/pane/index" {
    import ZnPane from "components/pane/pane.component";
    export * from "components/pane/pane.component";
    export default ZnPane;
    global {
        interface HTMLElementTagNameMap {
            'zn-pane': ZnPane;
        }
    }
}
declare module "utilities/on" {
    export type OnEvent = Event & {
        selectedTarget: EventTarget;
        path: EventTarget[];
    };
    interface OnEventListener {
        (evt: OnEvent): void;
    }
    export function on(delegate: EventTarget, eventName: string, targetSelector: string, callback: OnEventListener): () => void;
}
declare module "components/split-pane/split-pane.component" {
    import { type CSSResultGroup } from 'lit';
    import { Store } from "internal/storage";
    import ZincElement from "internal/zinc-element";
    import { PropertyValues } from "@lit/reactive-element";
    /**
     * @summary Split panes divide a container into two resizable sections.
     * @documentation https://zinc.style/components/split-pane
     * @status experimental
     * @since 1.0
     */
    export default class ZnSplitPane extends ZincElement {
        static styles: CSSResultGroup;
        storage: Storage;
        mouseMoveHandler: null | EventListener;
        mouseUpHandler: null | EventListener;
        private currentPixelSize;
        private currentPercentSize;
        private currentContainerSize;
        private focusChangeHandler;
        private primaryFull;
        private resizeObserver;
        private parentIsNarrow;
        calculatePixels: boolean;
        preferSecondarySize: boolean;
        minimumPaneSize: number;
        minimumSecondaryPaneSize: number;
        maximumPaneSize: number;
        initialSize: number;
        storeKey: string;
        border: boolean;
        vertical: boolean;
        primaryCaption: string;
        secondaryCaption: string;
        _focusPane: number;
        padded: boolean;
        paddedRight: boolean;
        gap: boolean;
        hide: 'primary' | 'secondary' | '';
        mergedNavigation: boolean;
        localStorage: boolean;
        storeTtl: number;
        protected _store: Store;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private keepSecondarySize;
        private refreshNarrowState;
        firstUpdated(changedProperties: PropertyValues): void;
        applyStoredSize(): void;
        resize(e: any): void;
        private storeSize;
        private handleResizerKeyDown;
        setSize(primaryPanelPixels: number): void;
        _setFocusPane(idx: number): void;
        private getDirectNestedSplitPanes;
        private updateNestedNavigationMerging;
        private getPaneIndexForNestedSplitPane;
        private getNestedNavigationItems;
        private getDirectNestedSplitPanesForPane;
        private getNavigationItems;
        protected render(): unknown;
    }
}
declare module "components/split-pane/index" {
    import ZnSplitPane from "components/split-pane/split-pane.component";
    export * from "components/split-pane/split-pane.component";
    export default ZnSplitPane;
    global {
        interface HTMLElementTagNameMap {
            'zn-split-pane': ZnSplitPane;
        }
    }
}
declare module "components/sidebar/sidebar.component" {
    import { type CSSResultGroup } from 'lit';
    import { OverlayScrollbarController } from "internal/overlay-scrollbar";
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Sidebars place secondary content in a column beside the main content.
     * @documentation https://zinc.style/components/sidebar
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     */
    export default class ZnSidebar extends ZincElement {
        static styles: CSSResultGroup;
        caption: string;
        open: boolean;
        startScrolled: boolean;
        wide: boolean;
        protected readonly _primaryScrollbar: OverlayScrollbarController;
        protected readonly _sideScrollbar: OverlayScrollbarController;
        private domObserver;
        constructor();
        connectedCallback(): void;
        scrollBottom(): void;
        render(): import("lit-html").TemplateResult<1>;
        _expander(): import("lit-html").TemplateResult<1>;
        handleClick(e: Event): void;
    }
}
declare module "components/sidebar/index" {
    import ZnSidebar from "components/sidebar/sidebar.component";
    export * from "components/sidebar/sidebar.component";
    export default ZnSidebar;
    global {
        interface HTMLElementTagNameMap {
            'zn-sidebar': ZnSidebar;
        }
    }
}
declare module "components/sp/sp.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    export const defaultSizes: {
        px: string;
        xxs: string;
        xs: string;
        sm: string;
        md: string;
        lg: string;
        xl: string;
    };
    /**
     * @summary A flexible layout container for spacing and arranging child elements in rows or columns with configurable gap, padding, and dividers.
     * @documentation https://zinc.style/components/sp
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     *
     * @csspart base - The component's base wrapper.
     */
    export default class ZnSp extends ZincElement {
        static styles: CSSResultGroup;
        divide: boolean;
        gap: keyof typeof defaultSizes;
        row: boolean;
        align: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
        justify: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
        grow: boolean;
        padX: boolean;
        padY: boolean;
        noGap: boolean;
        noPosition: boolean;
        flush: boolean;
        flushX: boolean;
        flushY: boolean;
        flushT: boolean;
        flushB: boolean;
        flushL: boolean;
        flushR: boolean;
        widthContainer: boolean;
        formContainer: boolean;
        wideFormContainer: boolean;
        connectedCallback(): void;
        protected render(): unknown;
    }
}
declare module "components/sp/index" {
    import ZnSp from "components/sp/sp.component";
    export * from "components/sp/sp.component";
    export default ZnSp;
    global {
        interface HTMLElementTagNameMap {
            'zn-sp': ZnSp;
        }
    }
}
declare module "components/stepper/stepper.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Steppers provide visual feedback about progress through a multi-step process or workflow.
     * @documentation https://zinc.style/components/stepper
     * @status experimental
     * @since 1.0
     *
     * @property {string} caption - A descriptive label displayed above the stepper to indicate the current step or phase.
     * @property {string} label - An optional label displayed above the caption, typically used for the wizard or workflow name.
     * @property {number} steps - The total number of steps in the process.
     * @property {number} value - The current step position (0 to steps). Progress is calculated as value/steps.
     * @property {boolean} show-progress - When true, displays the step count (e.g., "2 / 5 steps") next to the caption.
     *
     * @csspart step-container - The container holding the progress line and steps.
     * @csspart step-line - The background line showing the full step track.
     * @csspart step-progress - The filled progress indicator showing completion.
     * @csspart steps - The container for individual step markers.
     * @csspart step - An individual step marker circle.
     *
     * @cssproperty --zn-stepper-track-color - The color of the track.
     * @cssproperty --zn-stepper-marker-color - The color of upcoming step markers.
     * @cssproperty --zn-stepper-progress-color - The color of the fill and reached step markers.
     * @csspart header - The header container with caption and progress text.
     * @csspart caption - The caption text element.
     * @csspart progress - The progress count text (e.g., "2 / 5 steps").
     * @csspart label - The label text container.
     * @csspart info - The label text element.
     */
    export default class ZnStepper extends ZincElement {
        static styles: CSSResultGroup;
        caption: string;
        label: string;
        steps: number;
        value: number;
        showProgress: boolean;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/stepper/index" {
    import ZnStepper from "components/stepper/stepper.component";
    export * from "components/stepper/stepper.component";
    export default ZnStepper;
    global {
        interface HTMLElementTagNameMap {
            'zn-stepper': ZnStepper;
        }
    }
}
declare module "components/stat/stat.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import type { IconColor } from "components/icon/index";
    import ZnSkeleton from "components/skeleton/index";
    /**
     * @summary Displays a key metric, optionally compared with a previous value.
     * @documentation https://zinc.style/components/stats-tile
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     */
    export default class ZnStatsTile extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-skeleton': typeof ZnSkeleton;
        };
        caption: string;
        description: string;
        amount: string;
        type: string;
        previous: string;
        currency: string;
        showDelta: boolean;
        color: 'primary' | 'error' | 'info' | 'warning' | 'success' | 'neutral';
        /** `value-first` puts the amount under the caption with the description beneath it, and tints the amount rather
         * than the description with `color`. `tile` is a self-contained card: caption, amount, a footer with the delta and
         * `description`, an optional sparkline, and the default slot beneath. */
        layout: 'default' | 'value-first' | 'tile';
        /** Comma-separated values drawn as a sparkline under a `tile`. */
        spark: string;
        /** The sparkline's colour: a tone (`primary`, `info`, `success`, `warning`, `danger`, `ai`) or any CSS colour. */
        sparkColor: string;
        /** Treats a rise as bad news, so an increase is coloured as a loss (declines, refunds, failures). */
        invertDelta: boolean;
        /** A coloured dot before a `tile`'s caption. */
        tone: '' | 'info' | 'success' | 'warning' | 'danger' | 'neutral';
        /** Renders a `tile` as a toggle button, for tiles that filter the content below them. */
        selectable: boolean;
        /** Whether a `selectable` tile is pressed, or a linked tile marks the view the page is showing. */
        selected: boolean;
        /** How `show-delta` compares with `previous`: the relative change, or the difference in points. */
        deltaFormat: 'percent' | 'points';
        /** An icon shown beside the amount. */
        icon: string;
        /** The icon's color; without one it takes the amount's. */
        iconColor: IconColor;
        /** `large` gives the amount more weight, for a summary row of a few headline figures. */
        size: 'medium' | 'large';
        /** Pads the stat, for stats laid edge to edge in a flush container such as `zn-cols no-gap divide`. */
        padded: boolean;
        /** Makes the whole stat a link, marked with an arrow in its corner. */
        href: string;
        dataTarget: string;
        gaid: string;
        /** JSON fetched once to fill the stat: any of `caption`, `amount`, `description`, `previous`, `spark`,
         * `sparkColor` and `tone`. The stat's own attributes show until it loads; set `spark-color` when the response
         * brings a sparkline, so the placeholder holds its room. */
        dataUrl: string;
        /** Shows a `tile` as a placeholder. Set while `data-url` loads; the sparkline draws in once it clears. */
        loading: boolean;
        private loaded;
        private static readonly reel;
        private static readonly loadableKeys;
        protected willUpdate(changed: PropertyValues): void;
        protected updated(changed: PropertyValues): void;
        private loadData;
        private parseNumber;
        calcPercentageDifference(): number;
        getCurrentAmount(): string;
        private getDisplayAmount;
        diffText(): import("lit-html").TemplateResult<1> | null;
        private fromZero;
        private pointsDelta;
        private renderRoll;
        private renderAmount;
        private renderValueFirst;
        private percentDelta;
        private tileDelta;
        private sparkStroke;
        private renderSpark;
        private renderTile;
        render(): import("lit-html").TemplateResult<1>;
        private renderDefault;
    }
}
declare module "components/stat/index" {
    import ZnStat from "components/stat/stat.component";
    export * from "components/stat/stat.component";
    export default ZnStat;
    global {
        interface HTMLElementTagNameMap {
            'zn-stat': ZnStat;
        }
    }
}
declare module "components/scroll-container/scroll-container.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import { OverlayScrollbarController } from "internal/overlay-scrollbar";
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Scroll containers scroll their content between a fixed header and footer.
     * @documentation https://zinc.style/components/scroll-container
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     *
     * @cssproperty --zn-scroll-container-height - The height and maximum height of the scroll container.
     * @cssproperty --zn-scroll-container-gutter-gap - With `stable-gutter`, the gap between the content and the scrollbar.
     *
     * @csspart scrollbar - The thumb drawn over the content, except with `stable-gutter`.
     */
    export default class ZnScrollContainer extends ZincElement {
        static styles: CSSResultGroup;
        /** The height and maximum height of the scroll container. */
        height: string;
        startScrolled: boolean;
        /**
         * Always reserves the scrollbar, so content keeps its width as it grows or shrinks past the height, and hangs it
         * with a gap before it into the space to the container's end, so content lines up with what sits above and below.
         */
        stableGutter: boolean;
        private container;
        private footer;
        private _footerObserved;
        private _footerHeightFrame;
        private _scrollEndTimer;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        protected updated(changedProperties: PropertyValues): void;
        disconnectedCallback(): void;
        protected readonly _overlayScrollbar: OverlayScrollbarController;
        private _queueScrollEnd;
        private _cancelScrollEnd;
        scrollEnd(): void;
        private _syncFooterHeight;
        private readonly _footerResizeObserver;
        private readonly _domObserver;
        connectedCallback(): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/scroll-container/index" {
    import ZnScrollContainer from "components/scroll-container/scroll-container.component";
    export * from "components/scroll-container/scroll-container.component";
    export default ZnScrollContainer;
    global {
        interface HTMLElementTagNameMap {
            'zn-scroll-container': ZnScrollContainer;
        }
    }
}
declare module "components/progress-tile/progress-tile.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Progress tiles show a person and their status, with a bar filling up as their wait time runs out.
     * @documentation https://zinc.style/components/progress-tile
     * @status experimental
     * @since 1.0
     */
    export default class ZnProgressTile extends ZincElement {
        static styles: CSSResultGroup;
        startTime: number;
        waitTime: number;
        maxTime: number;
        endTime: number;
        maxWaitTime: number;
        waitingAgentResponse: boolean;
        status: string;
        avatar: string;
        caption: string;
        private _timerInterval;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private getHumanReadableTime;
        protected render(): unknown;
    }
}
declare module "components/progress-tile/index" {
    import ZnProgressTile from "components/progress-tile/progress-tile.component";
    export * from "components/progress-tile/progress-tile.component";
    export default ZnProgressTile;
    global {
        interface HTMLElementTagNameMap {
            'zn-progress-tile': ZnProgressTile;
        }
    }
}
declare module "components/progress-bar/progress-bar.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    export type ProgressBarColor = 'current' | 'info' | 'error' | 'success' | 'warning';
    /**
     * @summary Progress bars provide visual feedback about the completion status of a task or process.
     * @documentation https://zinc.style/components/progress-bar
     * @status experimental
     * @since 1.0
     *
     * @csspart header - The header container that contains the caption and progress text.
     * @csspart caption - The caption text element.
     * @csspart progress - The progress percentage text element.
     * @csspart bar - The SVG element containing the progress bar.
     * @csspart track - The background track of the progress bar.
     * @csspart fill - The filled portion of the progress bar indicating progress.
     * @csspart footer - The footer container that contains the description.
     * @csspart info - The description text element.
     *
     * @cssproperty --zn-border-color - The color of the progress bar background track.
     * @cssproperty --zn-progress-bar-color - The color of the progress bar fill.
     * @cssproperty --zn-text-heading - The color of the caption text.
     * @cssproperty --zn-text - The color of the progress percentage and description text.
     * @cssproperty --zn-spacing-x-small - The spacing between header/footer and the progress bar.
     */
    export default class ZnProgressBar extends ZincElement {
        static styles: CSSResultGroup;
        caption: string | undefined;
        color: ProgressBarColor;
        description: string | undefined;
        value: number | undefined;
        showProgress: boolean | undefined;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/progress-bar/index" {
    import ZnProgressBar from "components/progress-bar/progress-bar.component";
    export * from "components/progress-bar/progress-bar.component";
    export default ZnProgressBar;
    global {
        interface HTMLElementTagNameMap {
            'zn-progress-bar': ZnProgressBar;
        }
    }
}
declare module "components/order-table/order-table.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    interface OrderTableLine {
        caption?: string;
        summary?: string;
        data: string[];
    }
    interface OrderTableData {
        headers: string[];
        items: (OrderTableLine & {
            sub?: OrderTableLine[];
        })[];
        subtotal?: string;
        shipping?: string;
        tax?: string;
        discount?: string;
        total?: string;
        paid?: string;
        remaining?: string;
    }
    /**
     * @summary Order tables show grouped order lines followed by subtotal, shipping, tax, discount and total rows.
     * @documentation https://zinc.style/components/order-table
     * @status experimental
     * @since 1.0
     */
    export default class ZnOrderTable extends ZincElement {
        static styles: CSSResultGroup;
        data: OrderTableData;
        connectedCallback(): void;
        render(): import("lit-html").TemplateResult<1>;
        private renderGroup;
        private renderLine;
        private renderSummary;
    }
}
declare module "components/order-table/index" {
    import ZnOrderTable from "components/order-table/order-table.component";
    export * from "components/order-table/order-table.component";
    export default ZnOrderTable;
    global {
        interface HTMLElementTagNameMap {
            'zn-order-table': ZnOrderTable;
        }
    }
}
declare module "components/bulk-actions/bulk-actions.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    import ZnInput from "components/input/index";
    import ZnOption from "components/option/index";
    import ZnSelect from "components/select/index";
    export interface CreatedRule {
        id: string;
        name: string;
        value: string;
    }
    export type BulkActionData = BulkActionItem[];
    export interface BulkActionItem {
        id: string;
        name: string;
        type?: 'bool' | 'boolean' | 'date' | 'number';
        options?: {
            [key: string]: string;
        };
    }
    /**
     * @summary Bulk actions let users build a list of field-value pairs to apply to many records at once.
     * @documentation https://zinc.style/components/bulk-actions
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-button
     * @dependency zn-input
     * @dependency zn-option
     * @dependency zn-select
     */
    export default class ZnBulkActions extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-button': typeof ZnButton;
            'zn-input': typeof ZnInput;
            'zn-option': typeof ZnOption;
            'zn-select': typeof ZnSelect;
        };
        container: HTMLDivElement;
        addRule: ZnSelect;
        input: HTMLInputElement;
        name: string;
        value: PropertyKey;
        actions: BulkActionData;
        private _selectedRules;
        private _formController;
        get validationMessage(): string;
        get validity(): ValidityState;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        render(): import("lit-html").TemplateResult<1>;
        private _handleChange;
        private _addRule;
        private _createInput;
        private _updateValue;
        private _getRulePosition;
        private _changeRule;
        private _removeRule;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(message: string): void;
    }
}
declare module "components/bulk-actions/index" {
    import ZnBulkActions from "components/bulk-actions/bulk-actions.component";
    export * from "components/bulk-actions/bulk-actions.component";
    export default ZnBulkActions;
    global {
        interface HTMLElementTagNameMap {
            'zn-bulk-actions': ZnBulkActions;
        }
    }
}
declare module "components/editor/modules/toolbar/tool/tool.component" {
    import ZincElement from "internal/zinc-element";
    export default class ZnEditorTool extends ZincElement {
        uri: string;
        label: string;
        key: string;
        icon: string;
        handler: string;
        contextMenu: boolean;
        order?: number | null;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/editor/modules/toolbar/tool/index" {
    import ZnEditorTool from "components/editor/modules/toolbar/tool/tool.component";
    export * from "components/editor/modules/toolbar/tool/tool.component";
    export default ZnEditorTool;
    global {
        interface HTMLElementTagNameMap {
            'zn-editor-tool': ZnEditorTool;
        }
    }
}
declare module "components/editor/modules/toolbar/toolbar.component" {
    import { type CSSResultGroup, type PropertyValues } from "lit";
    import ZincElement from "internal/zinc-element";
    import type { EditorFeatureConfig } from "components/editor/editor.component";
    export default class ToolbarComponent extends ZincElement {
        static styles: CSSResultGroup;
        containerWidth: number;
        private _toolbarEl;
        private _groups;
        private _overflowMenu;
        private _overflowGroup;
        private _featureConfig;
        private _resizeId;
        private _fitRange;
        private _measured;
        private readonly _resizeObserver;
        private _movedContent;
        connectedCallback(): void;
        disconnectedCallback(): void;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        protected updated(changedProperties: PropertyValues): void;
        handleResize: (width?: number) => void;
        configureToolbar(config: EditorFeatureConfig): void;
        private getToolbarWidth;
        private getOverflowGroupWidth;
        private restoreMovedContent;
        private moveContentTo;
        private isGroupEmpty;
        private updateEmptyGroups;
        private _updateDividerClasses;
        private calculateOverflow;
        /** Shows every group and records their widths. Returns the toolbar width. */
        private measureGroups;
        /** Shows the leading groups that fit `width` and moves the rest into the overflow menu. */
        private layoutGroups;
        private _dispatchOverflowEvent;
        private populateOverflowMenu;
        render(): import("lit-html").TemplateResult<1>;
        private _textOptions;
        private _compactToolbar;
        private _formatOptions;
        private _commonFormatOptions;
        private _historyOptions;
        private _colorOptions;
        private _listOptions;
        private _insertOptions;
        private _emojiOptions;
        private _dateOption;
    }
}
declare module "components/editor/modules/dialog/dialog.component" {
    import { type CSSResultGroup, type PropertyValues } from "lit";
    import ZincElement from "internal/zinc-element";
    export default class DialogComponent extends ZincElement {
        static styles: CSSResultGroup;
        private hasFocus;
        /** Set when loaded content declares it renders its own header (including a
         * [dialog-closer] control) via a composed zn-dialog-header event, replacing
         * the floating chrome close button. */
        private hasContentHeader;
        dialogEl: HTMLDialogElement;
        open: boolean;
        uri: string;
        private closeWatcher;
        private _editorId;
        set editorId(value: string);
        connectedCallback(): void;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        private handleContentCloserClick;
        /** Inserts the element named by the control's `editor-content-id`: a `<template>` as HTML, anything else as text.
         * The control's form is submitted first, as inserting closes the dialog and detaches it. */
        private insertContent;
        setContent(content: string): void;
        handleOpenChange(): void;
        private addOpenListeners;
        private removeOpenListeners;
        private requestClose;
        private _getLoadingState;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/editor/modules/dialog/dialog" {
    import type DialogComponent from "components/editor/modules/dialog/dialog.component";
    import type Quill from "quill";
    class Dialog {
        private readonly _quill;
        private readonly _editorId;
        private readonly _document;
        private _component;
        constructor(quill: Quill, options: {
            editorId: string;
        });
        private _initDialog;
        get component(): DialogComponent;
        private _mountPoint;
        private createComponent;
        isOpen(): boolean;
        close(): void;
    }
    export default Dialog;
}
declare module "components/editor/modules/emoji/emoji-mart-loader" {
    import type { Picker, SearchIndex } from 'emoji-mart';
    export interface EmojiMart {
        Picker: typeof Picker;
        SearchIndex: typeof SearchIndex;
        data: Record<string, unknown>;
    }
    export function loadEmojiMart(): Promise<EmojiMart>;
}
declare module "components/editor/modules/emoji/emoji" {
    import Quill from 'quill';
    export interface EmojiResult {
        native?: string;
        skins?: {
            native?: string;
        }[];
        id?: string;
        shortcodes?: string;
    }
    class Emoji {
        private readonly _quill;
        private _mo;
        constructor(quill: Quill);
        private getHostEditor;
        private getToolbarEmojiContainer;
        private getTheme;
        initPicker(): void;
        private onEmojiSelect;
    }
    export default Emoji;
}
declare module "components/editor/modules/toolbar/toolbar" {
    import "components/editor/modules/toolbar/toolbar.component";
    import Quill from "quill";
    import QuillToolbar from "quill/modules/toolbar";
    import type { EditorFeatureConfig } from "components/editor/editor.component";
    import type ToolbarComponent from "components/editor/modules/toolbar/toolbar.component";
    class Toolbar extends QuillToolbar {
        private readonly _quill;
        private readonly _component;
        private _formatters;
        constructor(quill: Quill, options: {
            container: ToolbarComponent;
            handlers?: Record<string, (value?: any) => void>;
            config?: EditorFeatureConfig;
        });
        callFormat(key: string, value?: string | boolean | undefined): void;
        trigger(key: string): void;
        private _slottedToolButton;
        private _attachToolbarHandlers;
        private _onToolbarClick;
        private _syncToolbarState;
        private _updateHeadingFormatMenu;
        private _updateListFormatMenu;
        private _updateTextFormatMenu;
        private _updateColorFormatMenu;
        private _getTextFormats;
        private _updateMenuCheckedState;
        private _updateDropdownTrigger;
        private _syncButtonState;
        private _unlink;
        private _insertDivider;
        private _openDatePicker;
        private _openDialog;
        private _handleOverflowUpdate;
        private _addImage;
    }
    export default Toolbar;
}
declare module "components/editor/modules/attachment/attachment" {
    import type Quill from 'quill';
    interface AttachmentOptions {
        upload: (file: File) => Promise<{
            path: any;
            url: any;
            filename: any;
        }>;
        onFileUploaded?: (node: HTMLElement | null, { url }: {
            url: string;
        }) => void;
        onFileUploadFailed?: (error: Error) => void;
        attachmentInput?: HTMLInputElement;
    }
    export default class Attachment {
        private _quill;
        private _options;
        private _fileHolder;
        constructor(quill: Quill, options: AttachmentOptions);
        private _selectLocalImage;
        private _fileChanged;
        addAttachment(file: File, dataUrl?: string): void;
        private _attachmentContainer;
        private _createAttachmentContainer;
        private _insertAttachment;
        private _markAttachmentFailed;
        private _revokeObjectUrl;
        private _updateAttachment;
        private _createAttachment;
        /** Clear every staged attachment preview and reset the backing form input. */
        reset(): void;
        private _removeAttachment;
        private _uploadAttachment;
    }
}
declare module "components/editor/modules/context-menu/quick-action/quick-action.component" {
    import ZincElement from "internal/zinc-element";
    export default class ZnEditorQuickAction extends ZincElement {
        uri: string;
        label: string;
        content: string;
        key: string;
        icon: string;
        order?: number | null;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/editor/modules/context-menu/quick-action/index" {
    import ZnEditorQuickAction from "components/editor/modules/context-menu/quick-action/quick-action.component";
    export * from "components/editor/modules/context-menu/quick-action/quick-action.component";
    export default ZnEditorQuickAction;
    global {
        interface HTMLElementTagNameMap {
            'zn-editor-quick-action': ZnEditorQuickAction;
        }
    }
}
declare module "components/editor/modules/context-menu/context-menu" {
    import Quill from "quill";
    import type { EditorFeatureConfig } from "components/editor/editor.component";
    class ContextMenu {
        private _quill;
        private readonly _toolbarModule;
        private _menu;
        private _startIndex;
        /** Trigger position the user dismissed with Escape; the menu stays shut until they move off it. */
        private _dismissedIndex;
        private _keydownHandler;
        private _docClickHandler;
        private _pointerHeld;
        private _pointerReleaseHandler;
        private _featureConfig;
        private readonly _caretAnchor;
        constructor(quill: Quill, options: {
            config: EditorFeatureConfig;
        });
        private initComponent;
        private attachEvents;
        private onDocumentClick;
        private updateFromEditor;
        private caretRect;
        private getToolbarQuery;
        private onKeydown;
        private onItemSelect;
        private _clickToolbarItem;
        /** Items select on mousedown; a modal opened mid-press is light-dismissed by the pointerup landing on its backdrop. */
        private _afterPointerRelease;
        private _applySelectedFormat;
        private deleteLastIndex;
        private _getOptions;
        private show;
        private hide;
        isOpen(): boolean;
    }
    export default ContextMenu;
}
declare module "components/editor/modules/date-picker/date-picker" {
    import Quill from "quill";
    class DatePicker {
        private readonly _quill;
        constructor(quill: Quill);
        private _initPicker;
        private getToolbarDateContainer;
        private _onDateSelect;
    }
    export default DatePicker;
}
declare module "components/editor/modules/drag-drop/drag-drop" {
    import type Quill from 'quill';
    interface DragAndDropOptions {
        onDrop: (file: File, options: object) => void;
        draggableContentTypePattern: string;
        draggables: [];
    }
    export default class DragAndDrop {
        private _quill;
        private _options;
        private _container;
        private _draggables;
        constructor(quill: Quill, options: DragAndDropOptions);
        nullReturner: () => null;
        handleDrop: (e: DragEvent) => void;
    }
    export const getFileDataUrl: (file: any) => Promise<unknown>;
}
declare module "components/editor/modules/emoji/headless/headless-emoji.component" {
    import ZincElement from "internal/zinc-element";
    import type { CSSResultGroup, PropertyValues } from 'lit';
    export interface ResultItem {
        emojiChar: string;
        label: string;
    }
    export default class HeadlessEmojiComponent extends ZincElement {
        static styles: CSSResultGroup;
        open: boolean;
        query: string;
        results: ResultItem[];
        private _activeIndex;
        show(): void;
        hide(): void;
        setPosition(left: number, top: number): void;
        setActiveIndex(index: number): void;
        getActiveIndex(): number;
        private onMouseEnterItem;
        private onClickItem;
        protected willUpdate(changed: PropertyValues): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/editor/modules/emoji/headless/headless-emoji" {
    import "components/editor/modules/emoji/headless/headless-emoji.component";
    import Quill from 'quill';
    class HeadlessEmoji {
        private _quill;
        private _component;
        private _startIndex;
        private _keydownHandler;
        private _docClickHandler;
        constructor(quill: Quill);
        private initComponent;
        private attachEvents;
        private createComponent;
        private onDocumentClick;
        private updateFromEditor;
        private positionComponent;
        private getEmojiQuery;
        private onKeydown;
        private onEmojiSelect;
        private replaceAtQuery;
        private show;
        private hide;
        isOpen(): boolean;
    }
    export default HeadlessEmoji;
}
declare module "components/editor/modules/image-resize/image-resize" {
    import Quill, { Module } from "quill";
    interface ImageResizeOptions {
        overlayStyles?: Partial<CSSStyleDeclaration>;
    }
    class ImageResize extends Module<ImageResizeOptions> {
        static DEFAULTS: ImageResizeOptions;
        private _focusedImage;
        private _overlay;
        constructor(quill: Quill, options: ImageResizeOptions);
        handleClick: (e: MouseEvent) => void;
        handleScroll: () => void;
        show: (image: HTMLImageElement) => void;
        hide: () => void;
        showOverlay: () => void;
        hideOverlay: () => void;
        repositionElements: () => void;
        setUserSelect: (value: string) => void;
        checkImage: (e: KeyboardEvent) => void;
    }
    export default ImageResize;
}
declare module "components/editor/modules/merge-field/merge-field" {
    import Embed from "quill/blots/embed";
    import Quill from "quill";
    export interface MergeFieldValue {
        token: string;
        label: string;
    }
    /** A `{{token}}` replacement shown as a labelled chip, saved back out as the raw token. */
    export class MergeFieldBlot extends Embed {
        static blotName: string;
        static tagName: string;
        static className: string;
        static create(value: MergeFieldValue): HTMLElement;
        static value(node: HTMLElement): MergeFieldValue;
        html(): string;
    }
    export const normaliseToken: (token: string) => string;
    class MergeField {
        constructor(quill: Quill, options: {
            labels?: Record<string, string>;
        });
    }
    export default MergeField;
}
declare module "components/editor/modules/ai/panel/ai-panel.component" {
    import ZincElement from "internal/zinc-element";
    import type { CSSResultGroup } from "lit";
    export default class AIPanelComponent extends ZincElement {
        static styles: CSSResultGroup;
        promptInput: HTMLTextAreaElement;
        open: boolean;
        refine?: (prompt: string) => void;
        refineBuiltIn?: (e: Event) => void;
        show(): void;
        hide(): void;
        private handleTriggerKeyDown;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/editor/modules/ai/tooltip/ai-tooltip.component" {
    import ZincElement from "internal/zinc-element";
    import type { CSSResultGroup } from "lit";
    export default class AITooltipComponent extends ZincElement {
        static styles: CSSResultGroup;
        open: boolean;
        show(): void;
        hide(): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/textarea/textarea.component" {
    import { type CSSResultGroup } from 'lit';
    import { type SlashMenuItem } from "components/slash-menu/index";
    import ZincElement, { type ZincFormControl } from "internal/zinc-element";
    import ZnSlashItem from "components/slash-item/index";
    import ZnSlashMenu from "components/slash-menu/index";
    /**
     * @summary Textareas collect data from the user and allow multiple lines of text.
     * @documentation https://zinc.style/components/textarea
     * @status stable
     * @since 2.0
     *
     * @slot label - The textareas label. Alternatively, you can use the `label` attribute.
     * @slot label-tooltip - Used to add text that is displayed in a tooltip next to the label. Alternatively, you can use the `label-tooltip` attribute.
     * @slot context-note - Used to add contextual text that is displayed above the textarea, on the right. Alternatively, you can use the `context-note` attribute.
     * @slot help-text - Text that describes how to use the input. Alternatively, you can use the `help-text` attribute.
     * @slot slash-items - `<zn-slash-item>` elements describing the insertions offered by the slash menu. Items are
     *  picked up wherever they sit inside the textarea, so this slot name is optional.
     * @slot slash-menu - A `<zn-slash-menu>` to use instead of the built-in one, so its heading, sizing and styling can
     *  be set in markup. Any `<zn-slash-item>` children of it become the menu's items.
     *
     * @dependency zn-slash-item
     * @dependency zn-slash-menu
     *
     * @event zn-blur - Emitted when the control loses focus.
     * @event zn-change - Emitted when an alteration to the control's value is committed by the user.
     * @event zn-focus - Emitted when the control gains focus.
     * @event zn-input - Emitted when the control receives input.
     * @event zn-invalid - Emitted when the form control has been checked for validity and its constraints aren't satisfied.
     * @event zn-slash-select - Emitted when a slash menu item is chosen. Cancelable — call `preventDefault()` to
     *  suppress the insertion and handle the item yourself.
     * @event zn-slash-insert - Emitted after a slash menu item's value has been inserted.
     *
     * @csspart form-control - The form control that wraps the label, input, and help text.
     * @csspart form-control-label - The label's wrapper.
     * @csspart form-control-input - The input's wrapper.
     * @csspart form-control-help-text - The help text's wrapper.
     * @csspart base - The component's base wrapper.
     * @csspart textarea - The internal `<textarea>` control.
     * @csspart slash-menu - The slash menu shown at the caret.
     */
    export default class ZnTextarea extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-slash-item': typeof ZnSlashItem;
            'zn-slash-menu': typeof ZnSlashMenu;
        };
        private readonly formControlController;
        private readonly hasSlotController;
        private readonly resizeObserver;
        private pointerHeld;
        /** Ensures we only attempt to derive the initial value from light DOM content once */
        private _didInitFromContent;
        private escapeSwallowed;
        private readonly slashController;
        formControl: HTMLElement;
        input: HTMLTextAreaElement;
        slashMenuElement: ZnSlashMenu | null;
        hasFocus: boolean;
        /** Renders the slash menu only once it has been needed, keeping unused textareas cheap. */
        private hasSlashMenu;
        title: string;
        /** The name of the textarea, submitted as a name/value pair with form data. */
        name: string;
        /** The current value of the textarea, submitted as a name/value pair with form data. */
        value: string;
        /** The text area's size. */
        size: 'small' | 'medium' | 'large';
        /**  The textarea label. If you need to display HTML, use the `label` slot instead. */
        label: string;
        /** Text that appears in a tooltip next to the label. If you need to display HTML in the tooltip, use the `label-tooltip` slot instead. */
        labelTooltip: string;
        /** Text that appears above the textarea, on the right, to add additional context. If you need to display HTML in this text, use the `context-note` slot instead. */
        contextNote: string;
        /** The text area's help text. If you need to display HTML, use the `help-text` slot instead. */
        helpText: string;
        /** Placeholder text to show as a hint when the input is empty. */
        placeholder: string;
        /** The number of rows to display by default. */
        rows: number;
        /** Controls how the textarea can be resized. */
        resize: 'none' | 'vertical' | 'auto';
        /** Disables the textarea. */
        disabled: boolean;
        /** Makes the textarea readonly. */
        readonly: boolean;
        /**
         * By default, form controls are associated with the nearest containing `<form>` element. This attribute allows you
         * to place the form control outside of a form and associate it with the form that has this `id`. The form must be in
         * the same document or shadow root for this to work.
         */
        form: string;
        flush: boolean;
        /** Makes the textarea a required field. */
        required: boolean;
        /** Short text shown next to the label, styled like the help text, e.g. `optional`. */
        labelNote: string;
        /** The minimum length of input that will be considered valid. */
        minlength: number;
        /** The maximum length of input that will be considered valid. */
        maxlength: number;
        /** Controls whether and how text input is automatically capitalized as it is entered by the user. */
        autocapitalize: 'off' | 'none' | 'on' | 'sentences' | 'words' | 'characters';
        /** Indicates whether the browser's autocorrect feature is on or off. */
        autocorrect: string;
        /**
         * Specifies what permission the browser has to provide assistance in filling out form field values. Refer to
         * [this page on MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete) for available values.
         */
        autocomplete: string;
        /** Indicates that the input should receive focus on page load. */
        autofocus: boolean;
        /** Used to customize the label or icon of the Enter key on virtual keyboards. */
        enterkeyhint: 'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';
        /** Enables spell checking on the textarea. */
        spellcheck: boolean;
        /**
         * Tells the browser what type of data will be entered by the user, allowing it to display the appropriate virtual
         * keyboard on supportive devices.
         */
        inputmode: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';
        /**
         * Quick insertions offered by the slash menu. Accepts a JSON array of items, or the shorthand
         * `Brand name={{BRAND_NAME}}, Support email={{SUPPORT_EMAIL}}`. Can also be set as an array of
         * `SlashMenuItem` objects in JavaScript.
         */
        slashItems: SlashMenuItem[];
        /** Names of item sets registered with `registerSlashMenuPreset`, comma separated. */
        slashPreset: string;
        /** The characters that open the slash menu. */
        slashTrigger: string;
        /** The name the slash menu's list is announced by. */
        slashHeading: string;
        /** Hides the insertion keys normally shown against the slash menu's items. */
        slashHideKeys: boolean;
        /**
         * Lists the items most recently chosen here above the rest, remembered in `localStorage` under this
         * key. Share a key between the fields that should share a history; leave unset to offer no such list.
         */
        slashRecentKey: string;
        /**
         * Resolves additional items each time the menu opens, for lists that come from elsewhere (e.g. an
         * API). Receives the current query and may return a promise. JavaScript only.
         */
        slashItemsProvider?: (query: string) => SlashMenuItem[] | Promise<SlashMenuItem[]>;
        /** The default value of the form control. Primarily used for resetting the form control. */
        defaultValue: string;
        transparent: boolean;
        /** Gets the validity state object */
        get validity(): ValidityState;
        /** Gets the validation message */
        get validationMessage(): string;
        connectedCallback(): void;
        firstUpdated(): void;
        /** The insertions the slash menu offers, gathered from every source, in the order they were declared. */
        resolveSlashItems(search?: string): Promise<SlashMenuItem[]>;
        /** Opens the slash menu at the caret, inserting the trigger if it isn't already there. */
        showSlashMenu(): Promise<void>;
        /** Closes the slash menu. */
        hideSlashMenu(): void;
        private slottedSlashItems;
        private mountSlashMenu;
        private handleBlur;
        private handleChange;
        private handleFocus;
        private handleInput;
        private handleInvalid;
        private handleKeyDown;
        private handlePointerDown;
        private setTextareaHeight;
        handleDisabledChange(): void;
        handleRowsChange(): void;
        handleValueChange(): Promise<void>;
        /** Sets focus on the textarea. */
        focus(options?: FocusOptions): void;
        /** Removes focus from the textarea. */
        blur(): void;
        /** Selects all the text in the textarea. */
        select(): void;
        /** Gets or sets the textarea scroll position. */
        scrollPosition(position?: {
            top?: number;
            left?: number;
        }): {
            top: number;
            left: number;
        } | undefined;
        /** Sets the start and end positions of the text selection (0-based). */
        setSelectionRange(selectionStart: number, selectionEnd: number, selectionDirection?: 'forward' | 'backward' | 'none'): void;
        /** Replaces a range of text with a new string. */
        setRangeText(replacement: string, start?: number, end?: number, selectMode?: 'select' | 'start' | 'end' | 'preserve'): void;
        /** Checks for validity but does not show a validation message. Returns `true` when valid and `false` when invalid. */
        checkValidity(): boolean;
        /** Gets the associated form, if one exists. */
        getForm(): HTMLFormElement | null;
        /** Checks for validity and shows the browser's validation message if the control is invalid. */
        reportValidity(): boolean;
        /** Sets a custom validation message. Pass an empty string to restore validity. */
        setCustomValidity(message: string): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/textarea/index" {
    import ZnTextarea from "components/textarea/textarea.component";
    export * from "components/textarea/textarea.component";
    export default ZnTextarea;
    global {
        interface HTMLElementTagNameMap {
            'zn-textarea': ZnTextarea;
        }
    }
}
declare module "components/editor/modules/ai/index" {
    import Quill from "quill";
    class QuillAI {
        private _quill;
        private readonly _path;
        private _component;
        private _selectedText;
        private _prompt;
        private _aiResponseContent;
        constructor(quill: Quill, options: {
            path: string;
        });
        private _initComponent;
        private _attachEvents;
        private _latestContent;
        processAIRequest(): Promise<void>;
        private _createTooltipComponent;
        private _createPanelComponent;
        private _replaceTooltip;
        private _onDocumentClick;
        private _updateFromEditor;
        private _positionComponent;
        private _setPanelPosition;
        resetComponent(): void;
        private _show;
        private _hide;
        private _onEscapeKey;
        private _attachPanelEvents;
        private _clickPreDefinedEvent;
        private _enterCustomPrompt;
    }
    export default QuillAI;
}
declare module "components/editor/modules/time-tracking/time-tracking" {
    import type Quill from 'quill';
    interface TimeTrackingOptions {
        startTimeInput?: HTMLInputElement;
        openTimeInput?: HTMLInputElement;
    }
    export default class TimeTracking {
        private _quill;
        private _options;
        private _startTime;
        private _openTime;
        constructor(quill: Quill, options: TimeTrackingOptions);
        private _updateOpenTime;
        private _updateStartTime;
    }
}
declare module "components/editor/modules/events/zn-editor-insert" {
    export type ZnEditorInsertEvent = CustomEvent<{
        mode: 'insert' | 'replace';
        text?: string;
        html?: string;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-editor-insert': ZnEditorInsertEvent;
        }
    }
}
declare module "components/editor/editor.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import { Store } from "internal/storage";
    import ZincElement from "internal/zinc-element";
    import type { ZincFormControl } from "internal/zinc-element";
    export interface EditorFeatureConfig {
        codeBlocksEnabled?: boolean;
        dividersEnabled?: boolean;
        linksEnabled?: boolean;
        attachmentsEnabled?: boolean;
        imagesEnabled?: boolean;
        videosEnabled?: boolean;
        datesEnabled?: boolean;
        emojisEnabled?: boolean;
        codeEnabled?: boolean;
        compact?: boolean;
    }
    /**
     * @summary Editors are Quill-based rich text fields for formatted content, images, attachments and more.
     * @documentation https://zinc.style/components/editor
     * @status experimental
     * @since 1.0
     *
     * @slot help-text - Text under the editor. Alternatively, use the `help-text` attribute.
     */
    export default class ZnEditor extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        private formControlController;
        private readonly hasSlotController;
        private editor;
        private editorHtml;
        private toolbar;
        id: string;
        name: string;
        value: string;
        placeholder: string;
        /** Draws the editor as a form field: a bordered, resizable box under a small toolbar of bold, italic, link and lists. */
        compact: boolean;
        /** Adds a Source button that switches to editing the raw HTML, which is submitted as written. */
        sourceEnabled: boolean;
        /** Edits the HTML in place as a whole document, keeping layout the editor can't hold, such as a designed email. */
        documentMode: boolean;
        private documentFrame;
        /** Shows only the content, without a toolbar or box, such as the source beside a translation. */
        readonly: boolean;
        /** With `compact`, a short label inside the box ahead of the content, such as a language code. */
        prefix: string;
        private _sourceMode;
        /** Text under the editor that describes how to use it. If you need to display HTML, use the `help-text` slot instead. */
        helpText: string;
        interactionType: 'ticket' | 'chat';
        uploadAttachmentUrl: string;
        codeBlocksEnabled: boolean;
        dividersEnabled: boolean;
        linksEnabled: boolean;
        attachmentsEnabled: boolean;
        imagesEnabled: boolean;
        videosEnabled: boolean;
        datesEnabled: boolean;
        emojisEnabled: boolean;
        codeEnabled: boolean;
        aiEnabled: boolean;
        /**
         * Shows `{{token}}` replacements as highlighted chips, labelled from the matching `context-items`
         * quick action. The value still holds the raw tokens.
         */
        mergeFieldsEnabled: boolean;
        aiPath: string;
        /**
         * Caches unsent content while typing and restores it when the editor next loads,
         * so agent replies in tickets/chats survive reloads and navigation. Use a key
         * unique to the conversation (e.g. the ticket ID). The cache is cleared on submit.
         */
        storeKey: string;
        /** Cached-content expiry in seconds. Defaults to 1 day. */
        storeTtl: number;
        /** Cache to localStorage instead of sessionStorage, persisting across tabs and browser restarts. */
        localStorage: boolean;
        protected _store: Store;
        private quillElement;
        private _content;
        private _selectionRange;
        private _pendingUploads;
        get validity(): ValidityState;
        get validationMessage(): string;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(message: string): void;
        connectedCallback(): void;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        private _toggleSource;
        private _loadDocument;
        private _fitDocument;
        private _handleDocumentInput;
        private _handleSourceInput;
        private _mergeFieldLabels;
        private _handleTextChange;
        private _isEmpty;
        private _cacheContent;
        private _settleUpload;
        private _clearCachedContent;
        private _getQuillKeyboardBindings;
        private _handleEditorChange;
        private _handleEditorInsert;
        private _insertHtml;
        private _replaceTextAtSelection;
        private _insertTextAtSelection;
        private _closePopups;
        private _closeAiPanel;
        private _closeDialog;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/editor/index" {
    import ZnEditor from "components/editor/editor.component";
    export * from "components/editor/editor.component";
    export default ZnEditor;
    global {
        interface HTMLElementTagNameMap {
            'zn-editor': ZnEditor;
        }
    }
}
declare module "components/filter-wrapper/filter-wrapper.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Filter wrappers submit the filter inputs inside them to a parent data table.
     * @documentation https://zinc.style/components/filter-wrapper
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     */
    export default class ZnFilterWrapper extends ZincElement {
        static styles: CSSResultGroup;
        button: string;
        /** Submits the filters when Enter is pressed in a text field. */
        submitOnEnter: boolean;
        /** Shown on the submit button while results load. */
        loadingText: string;
        private loading;
        private submitButton;
        private formActions;
        /** The filter controls in play: those in a zn-tabs panel inside the wrapper count only while their tab is open. */
        private get controls();
        private inClosedTab;
        private handleClick;
        /** Empties the controls in play; the results stay until the next search. */
        handleReset: (event: Event) => void;
        handleSubmit: (event: Event) => void;
        private setLoading;
        handleKeyDown: (event: KeyboardEvent) => void;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private renderDefaultButton;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/filter-wrapper/index" {
    import ZnFilterWrapper from "components/filter-wrapper/filter-wrapper.component";
    export * from "components/filter-wrapper/filter-wrapper.component";
    export default ZnFilterWrapper;
    global {
        interface HTMLElementTagNameMap {
            'zn-filter-wrapper': ZnFilterWrapper;
        }
    }
}
declare module "components/form-actions/form-actions.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    export default class ZnFormActions extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-button': typeof ZnButton;
        };
        /** The submit button's text. */
        submitText: string;
        /** The submit button's icon. */
        submitIcon: string;
        /** Adds a cancel button. Closes the containing dialog or slideout, if any, and emits `zn-cancel`. */
        withCancel: boolean;
        /** The cancel button's text. */
        cancelText: string;
        /** The cancel button's icon. */
        cancelIcon: string;
        /** Adds a reset button that resets the form. */
        withReset: boolean;
        /** The reset button's text. */
        resetText: string;
        /** The reset button's icon. */
        resetIcon: string;
        /**
         * Which side the buttons sit on. `start` puts them on the left with submit first, as on a search panel, and moves
         * extra content without its own `align` to the right.
         */
        align: 'start' | 'end';
        /** The id of the form to act on. If omitted, the closest containing form is used. */
        form: string;
        /**
         * Shows the submit button loading and ignores further submits until the console reports the request finished,
         * so a slow save such as an upload can't be sent twice. Only for forms the console submits.
         */
        loadingOnSubmit: boolean;
        /**
         * Hides the row until the form's values differ from when it loaded or was last saved, and hides it again once
         * they match.
         */
        hideUntilChanged: boolean;
        private submitting;
        private watchedForm;
        private changeForm;
        private baseline;
        private interacted;
        connectedCallback(): void;
        disconnectedCallback(): void;
        /**
         * The form's values, compared against the baseline. Read from the controls directly, since building FormData runs
         * zinc controls' formdata handlers, which trim the value being typed.
         */
        private snapshot;
        private checkForChanges;
        private markSaved;
        private refreshBaseline;
        private handleFormReset;
        private handleFormSubmit;
        private handleRequested;
        private handleDone;
        private getForm;
        /** The filter wrapper the buttons act on when there is no form. */
        private getFilterWrapper;
        /** Shows the submit button loading while a filter wrapper fetches its results. */
        setLoading(loading: boolean): void;
        private handleCancel;
        private handleReset;
        private handleSubmit;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/form-actions/index" {
    import ZnFormActions from "components/form-actions/form-actions.component";
    export * from "components/form-actions/form-actions.component";
    export default ZnFormActions;
    global {
        interface HTMLElementTagNameMap {
            'zn-form-actions': ZnFormActions;
        }
    }
}
declare module "components/form-group/form-group.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Form groups label and lay out related form controls in a grid.
     * @documentation https://zinc.style/components/form-group
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     * @slot chip - A chip displayed under the form group's help text.
     *
     * @csspart form-control-text - The column holding the label, help text and chip.
     *
     * @cssproperty --zn-form-group-sticky-top - Offset the label column sticks at while the inputs scroll past.
     * @cssproperty --zn-form-group-aside-width - Width of the label column of an `aside` group.
     * @cssproperty --zn-form-group-column-min - Narrowest a `columns` field gets before the row drops a column.
     * @cssproperty --zn-form-group-column-max - Widest a `columns` field grows.
     */
    export default class ZnFormGroup extends ZincElement {
        static styles: CSSResultGroup;
        private readonly hasSlotController;
        /**
         * The form group's label. Required for proper accessibility. If you need to display HTML, use the `label` slot
         * instead.
         */
        label: string;
        /**
         * Text that appears in a tooltip next to the label. If you need to display HTML in the tooltip, use the
         * `label-tooltip` slot instead.
         */
        labelTooltip: string;
        /** The form groups help text. If you need to display HTML, use the `help-text` slot instead. */
        helpText: string;
        forceCols: boolean;
        layout: string;
        /** Labels the group like one of its fields and keeps it tight to them, for a section inside a form or dialog. */
        compact: boolean;
        pad: boolean;
        /** Sets the label in a narrow fixed column beside the fields, stacking above them once the group is too narrow. */
        aside: boolean;
        /** Lays the fields out this many to a row, each capped at `--zn-form-group-column-max`; `span` is ignored. */
        columns: number;
        /** The scroller the label is moved against by hand; null while native sticky is enough. */
        private tracked;
        /** Set while the compositor is running the movement off a scroll timeline instead. */
        private animation;
        private stickyTop;
        private frame;
        private rebind;
        private offset;
        private resizeObserver;
        private observedAncestors;
        connectedCallback(): void;
        disconnectedCallback(): void;
        protected firstUpdated(changedProperties: PropertyValues): void;
        private get labelColumn();
        /** Coalesces scroll and resize work into one frame. */
        private schedule;
        /**
         * Native sticky only follows the nearest scroll container. Where that container isn't the one
         * the user actually scrolls — a `zn-panel` body sized to its content inside a scrolling
         * slideout, say — the label never moves, so it is moved against the real scroller instead.
         */
        private bind;
        /**
         * The label's whole journey, as the scroll positions it turns at: still until the fieldset's top reaches the sticky
         * line, then a pixel for every pixel of scroll until it has crossed the fieldset. `fill: both` holds it at either
         * end, which is the clamp the scroll handler applies by hand.
         */
        private scrollLinkedTravel;
        /** Drops everything this component has put on the label or on the scroller. */
        private detach;
        /**
         * The label's travel is measured against the scroller, so content growing elsewhere in it — a sibling group revealing
         * more fields — leaves the label at a stale position until something re-measures. Any such growth resizes a box
         * between this group and the scroller.
         */
        private observeAncestors;
        /** The document scrolls through the window, every other scroller reports its own events. */
        private scrollTarget;
        /** Where the scroller's own top edge sits, which for the document is the top of the viewport. */
        private visibleTop;
        private get fieldset();
        private readonly onScroll;
        private readonly onScrollEnd;
        private readonly onViewportResize;
        private positionLabel;
        /** The box native sticky would anchor to, whether or not it can be scrolled. */
        private nearestScrollContainer;
        /** The nearest ancestor the user can actually scroll, falling back to the document. */
        private scrollingAncestor;
        private isScrollContainer;
        /** Walks the flattened tree, so slots and shadow boundaries are crossed the way layout does. */
        private ancestors;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/form-group/index" {
    import ZnFormGroup from "components/form-group/form-group.component";
    export * from "components/form-group/form-group.component";
    export default ZnFormGroup;
    global {
        interface HTMLElementTagNameMap {
            'zn-form-group': ZnFormGroup;
        }
    }
}
declare module "components/input-group/input-group.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary A wrapper component that groups inputs and selects visually.
     * @documentation https://zinc.style/components/input-group
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot for inputs and selects.
     * @slot label - The input group's label. Alternatively, you can use the `label` attribute.
     *
     * @csspart base - The component's base wrapper.
     * @csspart form-control - The form control wrapper.
     * @csspart form-control-label - The label's wrapper.
     * @csspart form-control-input - The input group container.
     */
    export default class ZnInputGroup extends ZincElement {
        static styles: CSSResultGroup;
        private readonly hasSlotController;
        defaultSlot: HTMLSlotElement;
        /** The input group's label. If you need to display HTML, use the `label` slot. */
        label: string;
        /** Adds a gap between the grouped elements, preserving individual border radii. Use `sm`, `md`, or `lg`. */
        gap: 'sm' | 'md' | 'lg';
        private handleSlotChange;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/input-group/index" {
    import ZnInputGroup from "components/input-group/input-group.component";
    export * from "components/input-group/input-group.component";
    export default ZnInputGroup;
    global {
        interface HTMLElementTagNameMap {
            'zn-input-group': ZnInputGroup;
        }
    }
}
declare module "components/linked-select/linked-select.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnSelect from "components/select/index";
    import type { ZincFormControl } from "internal/zinc-element";
    import type { ZnSelectEvent } from "events/zn-select";
    interface linkedSelectOption {
        [key: string]: string;
    }
    interface linkedSelectOptions {
        [key: string]: linkedSelectOption;
    }
    /**
     * @summary Linked selects offer options that depend on the value chosen in another select.
     * @documentation https://zinc.style/components/linked-select
     * @status experimental
     * @since 1.0
     */
    export default class ZnLinkedSelect extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        name: string;
        value: string | string[];
        /** The default value of the form control. Primarily used for resetting the form control. */
        defaultValue: string | string[];
        checked: boolean;
        options: linkedSelectOptions;
        linkedSelect: string;
        cacheKey: string;
        label: string;
        /** Automatically select the first option of the linked group when no value is set. */
        selectFirst: boolean;
        /** Allows more than one option of the linked group to be selected. */
        multiple: boolean;
        placeholder: string;
        clearable: boolean;
        search: boolean;
        helpText: string;
        input: ZnSelect;
        private linkedSelectElement;
        private readonly formControlController;
        get displayLabel(): string;
        get validity(): ValidityState;
        get validationMessage(): string;
        connectedCallback(): void;
        protected willUpdate(_changedProperties: PropertyValues): void;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        disconnectedCallback(): void;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(message: string): void;
        handleLinkedSelectChange: () => void;
        private serialisedValue;
        handleChange(e: Event): void;
        handleSelectChange: (e: ZnSelectEvent) => void;
        /** The options of the group the linked select currently points at. */
        private currentOptions;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/linked-select/index" {
    import ZnLinkedSelect from "components/linked-select/linked-select.component";
    export * from "components/linked-select/linked-select.component";
    export default ZnLinkedSelect;
    global {
        interface HTMLElementTagNameMap {
            'zn-linked-select': ZnLinkedSelect;
        }
    }
}
declare module "components/rating/rating.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import type { ZincFormControl } from "internal/zinc-element";
    /**
     * @summary Ratings let users view and give feedback with stars.
     * @documentation https://zinc.style/components/rating
     * @status experimental
     * @since 1.0
     *
     * @slot help-text - Text that describes how to use the rating. Alternatively, you can use the `help-text` attribute.
     *
     * @csspart form-control - The form control that wraps the symbols and help text.
     * @csspart form-control-help-text - The help text's wrapper.
     * @csspart base - The component's base wrapper.
     * @csspart preview - The value shown next to the symbols when `preview` is enabled.
     *
     * @cssproperty --preview-color - The color of the preview value.
     * @cssproperty --preview-size - The font size of the preview value.
     */
    export default class ZnRating extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        private readonly formControlController;
        private readonly hasSlotController;
        rating: HTMLElement;
        symbols: HTMLElement;
        private hoverValue;
        private isHovering;
        label: string;
        /** The rating's help text. If you need to display HTML, use the `help-text` slot instead. */
        helpText: string;
        name: string;
        value: number;
        /** The default value of the form control. Primarily used for resetting the form control. */
        defaultValue: number;
        max: number;
        precision: number;
        readonly: boolean;
        disabled: boolean;
        /** Displays the value alongside the symbols, updating live as the pointer moves across them. */
        preview: boolean;
        size: 'small' | 'medium' | 'large';
        getSymbol: (value: number) => string;
        /** Gets the validity state object */
        get validity(): ValidityState;
        /** Gets the validation message */
        get validationMessage(): string;
        /** Checks the validity but does not show a validation message. Returns `true` when valid and `false` when invalid. */
        checkValidity(): boolean;
        /** Gets the associated form, if one exists. */
        getForm(): HTMLFormElement | null;
        /** Checks for validity and shows the browser's validation message if the control is invalid. */
        reportValidity(): boolean;
        /** Sets a custom validation message. Pass an empty string to restore validity. */
        setCustomValidity(): void;
        private _roundToPrecision;
        private _getValueFromXCoordinate;
        private _formatValue;
        private _getValueFromMousePosition;
        private _getValueFromTouchPosition;
        private _setValue;
        private _handleKeyDown;
        private _handleClick;
        private _handleMouseEnter;
        private _handleMouseMove;
        private _handleMouseLeave;
        private _handleTouchStart;
        private _handleTouchMove;
        private _handleTouchEnd;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/rating/index" {
    import ZnRating from "components/rating/rating.component";
    export * from "components/rating/rating.component";
    export default ZnRating;
    global {
        interface HTMLElementTagNameMap {
            'zn-rating': ZnRating;
        }
    }
}
declare module "utilities/animation-registry" {
    export interface ElementAnimation {
        keyframes: Keyframe[];
        rtlKeyframes?: Keyframe[];
        options?: KeyframeAnimationOptions;
    }
    export interface ElementAnimationMap {
        [animationName: string]: ElementAnimation;
    }
    export interface GetAnimationOptions {
        /**
         * The component's directionality. When set to "rtl", `rtlKeyframes` will be preferred over `keyframes` where
         * available using getAnimation().
         */
        dir: string;
    }
    /**
     * Sets a default animation. Components should use the `name.animation` for primary animations and `name.part.animation`
     * for secondary animations, e.g. `dialog.show` and `dialog.overlay.show`. For modifiers, use `drawer.showTop`.
     */
    export function setDefaultAnimation(animationName: string, animation: ElementAnimation | null): void;
    /** Sets a custom animation for the specified element. */
    export function setAnimation(el: Element, animationName: string, animation: ElementAnimation | null): void;
    /** Gets an element's animation. Falls back to the default if no animation is found. */
    export function getAnimation(el: Element, animationName: string, options: GetAnimationOptions): ElementAnimation;
}
declare module "components/file/file.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement, { type ZincFormControl } from "internal/zinc-element";
    import ZnDialog from "components/dialog/index";
    import type ZnButton from "components/button/index";
    /**
     * @summary File controls allow selecting an arbitrary number of files for uploading.
     * @documentation https://zinc.style/components/drag-upload
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-button
     * @dependency zn-icon
     * @dependency zn-dialog
     *
     * @slot label - The file control's label. Alternatively, you can use the `label` attribute.
     * @slot help-text - Text that describes how to use the file control.
     *    Alternatively, you can use the `help-text` attribute.
     * @slot trigger - Optional content to be used as trigger instead of the default content.
     *    Opening the file dialog on click and as well as drag and drop will work for this content.
     *    Following attributes will no longer work: *label*, *droparea*, *help-text*, *size*,
     *    *hide-value*. Also if using the disabled attribute, the disabled styling will not be
     *    applied and must be taken care of yourself.
     *
     * @event zn-blur - Emitted when the control loses focus.
     * @event zn-change - Emitted when an alteration to the control's value is committed by the user.
     * @event zn-clear - Emitted when the user confirms clearing the selected file or `src`.
     * @event zn-error - Emitted when multiple files are selected via drag and drop, without
     * the `multiple` property being set.
     * @event zn-focus - Emitted when the control gains focus.
     * @event zn-input - Emitted when the control receives input.
     *
     * @csspart form-control - The form control that wraps the label, input, and help text.
     * @csspart form-control-label - The label's wrapper.
     * @csspart form-control-input - The input's wrapper.
     * @csspart form-control-help-text - The help text's wrapper.
     * @csspart button-wrapper - The wrapper around the button and text value.
     * @csspart button - The zn-button acting as a file input.
     * @csspart button__base - The zn-button's exported `base` part.
     * @csspart value - The chosen files or placeholder text for the file input.
     * @csspart droparea - The element wrapping the drop zone.
     * @csspart droparea-background - The empty drop zone, or the image preview stage once a file is chosen.
     * @csspart upload - The upload button shown in the droparea when no file is selected.
     * @csspart preview - The image preview rendered in the droparea for previewable files.
     * @csspart file - The row showing the chosen file's icon, name, meta and clear button.
     * @csspart filename - The file name in the file row.
     * @csspart clear - The clear button rendered in the droparea when a file is present.
     * @csspart clear-confirm - The confirmation dialog shown before clearing the file.
     * @csspart link - The current link anchor rendered when `show-link` is enabled.
     * @csspart trigger - The container that wraps the trigger.
     *
     * @animation file.iconDrop - The animation to use for the file icon
     * when a file is dropped
     * @animation file.text.disappear - The disappear animation to use for the file placeholder text
     * when a file is dropped
     * @animation file.text.appear - The appear animation to use for the file placeholder text
     * when a file is dropped
     */
    export default class ZnFile extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-dialog': typeof ZnDialog;
        };
        private readonly formControlController;
        /** Set when the user clears the control; reset when a file is chosen. */
        private clearedByUser;
        private readonly hasSlotController;
        private readonly localize;
        private userIsDragging;
        private fileObjectUrl;
        private failedPreviewSrc;
        input: HTMLInputElement;
        button: ZnButton;
        dropareaWrapper: HTMLDivElement;
        dropareaIcon: HTMLSpanElement;
        inputChosen: HTMLSpanElement;
        clearConfirmDialog: HTMLElement & {
            show: () => void;
            hide: () => void;
        };
        /**
         * The selected files as a FileList object containing a list of File objects.
         * The FileList behaves like an array, so you can get the number of selected files
         * via its length property.
         * [see MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file#getting_information_on_selected_files)
         *
         * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file#getting_information_on_selected_files
         */
        set files(v: FileList | null);
        get files(): FileList | null;
        /** The name of the file control, submitted as a name/value pair with form data. */
        name: string;
        /**
         * The current value of the input, submitted as a name/value pair with form data.
         * Beware that the only valid value when setting a file input is an empty string!
         */
        /**
         * The value of the file control contains a string that represents the path of the selected file.
         * If multiple files are selected, the value represents the first file in the list.
         * If no file is selected, the value is an empty string.
         * Beware that the only valid value when setting a file control is an empty string!
         * [see MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file#value)
         *
         * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file#value
         */
        set value(v: string);
        get value(): string;
        /** The default value of the form control. Primarily used for resetting the form control. */
        defaultValue: string;
        /** The file control's size. */
        size: 'small' | 'medium' | 'large';
        /** The file control's label. If you need to display HTML, use the `label` slot instead. */
        label: string;
        /** If this is set, then the only way to remove files is to click the cross next to them. */
        clearable: boolean;
        /**
         * The file control's help text.
         * If you need to display HTML, use the `help-text` slot instead.
         */
        helpText: string;
        /** Disables the file control. */
        disabled: boolean;
        /** Draw the file control as a drop area */
        droparea: boolean;
        /**
         * Comma separated list of supported file types
         * [see MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/accept)
         *
         * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/accept
         * @example <zn-file accept=".jpg,.jpeg,.png,.gif,text/plain,image/*"></zn-file>
         */
        accept: string;
        /**
         * Specifies the types of files that the server accepts.
         * Can be set either to user or environment.
         * Works only when not using a droparea!
         * [see MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/capture)
         *
         * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/capture
         */
        capture: 'user' | 'environment';
        /**
         * Indicates whether the user can select more than one file.
         * Has no effect if webkitdirectory is set.
         * [see MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file#multiple)
         *
         * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file#multiple
         */
        multiple: boolean;
        /**
         * Indicates that the file control should let the user select directories instead of files.
         * When a directory is selected, the directory and its entire hierarchy of contents are included
         * in the set of selected items.
         * Note: This is a non-standard attribute but is supported in the major browsers.
         * [see MDN](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/webkitdirectory)
         *
         * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/webkitdirectory
         */
        webkitdirectory: boolean;
        /**
         * By default, form controls are associated with the nearest containing `<form>` element.
         * This attribute allows you to place the form control outside of a form and associate it
         * with the form that has this `id`. The form must be in the same document
         * or shadow root for this to work.
         */
        form: string;
        /** Makes the input a required field. */
        required: boolean;
        /** Suppress the value from being displayed in the file control */
        hideValue: boolean;
        /**
         * URL of an already-uploaded file (e.g., from a CDN) to display as the current value
         * when no file has been selected locally. If the URL points to an image, it is rendered
         * as a preview inside the droparea. Otherwise the URL is shown as a filename.
         */
        src: string;
        /**
         * When enabled, automatically submit the surrounding form whenever the value changes
         * (file selected, dropped, or cleared). Useful for forms that only contain this control
         * and a CSRF token.
         */
        triggerSubmit: boolean;
        /**
         * When enabled, render the current link (`previewSrc`) as a clickable URL below the control.
         * Useful for showing the existing CDN link alongside the preview.
         */
        showLink: boolean;
        /**
         * When set, a chosen file is immediately POSTed (multipart, field `file`) to this URL.
         * The endpoint must respond with JSON `{"url": "..."}`; that URL becomes the control's
         * value (and `src` preview) in place of the file bytes, so the control works inside
         * JSON-serialising hosts such as `zn-page-builder`. Emits `zn-error` when the upload fails.
         */
        uploadUrl: string;
        /** The largest each file can be, in megabytes. A bigger file makes the control invalid. 0 for no limit. */
        maxSize: number;
        private uploading;
        /** Gets the validity state object */
        get validity(): ValidityState;
        /** Gets the validation message */
        get validationMessage(): string;
        /**
         * Checks for validity but does not show a validation message.
         * Returns `true` when valid and `false` when invalid.
         */
        checkValidity(): boolean;
        /** Gets the associated form, if one exists. */
        getForm(): HTMLFormElement | null;
        /** Checks for validity and shows the browser's validation message if the control is invalid. */
        reportValidity(): boolean;
        /** Sets a custom validation message. Pass an empty string to restore validity. */
        setCustomValidity(message: string): void;
        handleDisabledChange(): void;
        handleValueChange(): Promise<void>;
        /** Sets focus on the button or droparea. */
        focus(options?: FocusOptions): void;
        /** Removes focus from the button or droparea. */
        blur(): void;
        private handleInvalid;
        private handleFiles;
        private handleTransferItems;
        private getFilesFromEntry;
        private handleClick;
        private handleDropareaKeyDown;
        /** Handles the change event of the native input */
        private checkSize;
        private handleChange;
        /**
         * Uploads the chosen file to `uploadUrl` and adopts the returned URL as the
         * control's value. The local file preview stays visible while the upload runs.
         */
        private uploadFile;
        private handleDragOver;
        private handleDragLeave;
        private handleDrop;
        /**
         * Handle the focus of the droparea and emit focus event
         */
        private handleFocus;
        /**
         * Handle the blur of the droparea and emit blur event
         */
        private handleBlur;
        /**
         * Remove a file from the list of files
         */
        private removeFile;
        /** Open the confirm dialog before clearing. */
        private handleClearClick;
        /** Clear the current value after the user confirms. */
        private confirmClear;
        /**
         * Programmatically clears the selected file and any external `src` without
         * confirmation. Unlike a user-initiated clear, this does not flag the control
         * to submit an empty value.
         */
        clear(): void;
        private updatePreview;
        /**
         * Returns the URL currently shown in the droparea — the locally-selected file's object URL
         * if a file is selected, otherwise the externally supplied `src`. Useful for getting the
         * current CDN link to submit alongside form data.
         */
        get previewSrc(): string;
        disconnectedCallback(): void;
        private renderFileValueWithDelete;
        private renderDroparea;
        private fileMeta;
        private renderButton;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/file/index" {
    import ZnFile from "components/file/file.component";
    export * from "components/file/file.component";
    export default ZnFile;
    global {
        interface HTMLElementTagNameMap {
            'zn-file': ZnFile;
        }
    }
}
declare module "components/checkbox-group/checkbox-group.component" {
    import { type CSSResultGroup } from 'lit';
    import { FormControlController } from "internal/form";
    import ZincElement from "internal/zinc-element";
    import type { ZincFormControl } from "internal/zinc-element";
    /**
     * @summary Checkbox groups combine checkboxes into a single form control with one label and value.
     * @documentation https://zinc.style/components/checkbox-group
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot where `<zn-checkbox>` elements are placed.
     * @slot label - The checkbox group's label. Required for proper accessibility. Alternatively, you can use the `label` attribute.
     * @slot label-tooltip - Used to add text that is displayed in a tooltip next to the label. Alternatively, you can use the `label-tooltip` attribute.
     * @slot help-text - Text that describes how to use the checkbox group. Alternatively, you can use the `help-text` attribute.
     *
     * @event zn-change - Emitted when the checkbox group's selected value changes.
     * @event zn-input - Emitted when the checkbox group receives user input.
     * @event zn-invalid - Emitted when the form control has been checked for validity and its constraints aren't satisfied.
     *
     * @csspart form-control - The form control that wraps the label, input, and help text.
     * @csspart form-control-label - The label's wrapper.
     * @csspart form-control-input - The input's wrapper.
     * @csspart form-control-help-text - The help text's wrapper.
     *
     * @cssproperty --zn-checkbox-group-column-width - Minimum column width used by the horizontal contained grid, or the card basis when `wrap` is set.
     */
    export default class ZnCheckboxGroup extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        protected readonly formControlController: FormControlController;
        private readonly hasSlotController;
        private customValidityMessage;
        private validationTimeout;
        defaultSlot: HTMLSlotElement;
        validationInput: HTMLInputElement;
        private errorMessage;
        /**
         * The checkbox group's label. Required for proper accessibility. If you need to display HTML, use the `label` slot instead. */
        label: string;
        /** Text that appears in a tooltip next to the label. If you need to display HTML in the tooltip, use the `label-tooltip` slot instead. */
        labelTooltip: string;
        /** The checkbox groups's help text. If you need to display HTML, use the `help-text` slot instead. */
        helpText: string;
        /** The name of the checkbox group, submitted as a name/value pair with form data. */
        name: string;
        /**
         * The current value of the checkbox group, submitted as a name/value pair with form data.
         */
        value: string[];
        /** The checkbox group's size. This size will be applied to all child checkboxes. */
        size: 'small' | 'medium' | 'large';
        /** The checkbox group's orientation. Changes the group's layout from the default (vertical) to horizontal. */
        horizontal: boolean;
        /** The checkbox group's style. Changes the group's style from the default (plain) style to the 'contained' style. This style will be applied to all child checkboxes. */
        contained: boolean;
        /** Squares off the corners of every contained checkbox in the group, which are rounded by default. */
        square: boolean;
        /** Centres the text of every contained checkbox in the group. */
        centered: boolean;
        /**
         * Lays horizontal contained checkboxes out as a wrapping row instead of an equal-width grid, so each one sizes from
         * `--zn-checkbox-group-column-width` (set it to `auto` to size from content) and wraps onto a new line when needed.
         */
        wrap: boolean;
        /**
         * By default, form controls are associated with the nearest containing `<form>` element. This attribute allows you
         * to place the form control outside of a form and associate it with the form that has this `id`. The form must be in
         * the same document or shadow root for this to work.
         */
        form: string;
        /** Ensures at least one child checkbox is checked before allowing the containing form to submit. */
        required: boolean;
        /** Gets the validity state object */
        get validity(): ValidityState;
        /** Gets the validation message */
        get validationMessage(): string;
        connectedCallback(): void;
        firstUpdated(): void;
        private getAllCheckboxes;
        private handleCheckboxClick;
        private handleInvalid;
        private syncCheckboxElements;
        private syncCheckboxes;
        private updateCheckboxValidity;
        private getValueFromCheckboxes;
        private addEventListenerToCheckboxes;
        handleSizeChange(): void;
        handleValueChange(): void;
        /** Checks for validity but does not show a validation message. Returns `true` when valid and `false` when invalid. */
        checkValidity(): boolean;
        /** Gets the associated form, if one exists. */
        getForm(): HTMLFormElement | null;
        /** Checks for validity and shows the browser's validation message if the control is invalid. */
        reportValidity(): boolean;
        /** Sets a custom validation message. Pass an empty string to restore validity. */
        setCustomValidity(message?: string): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/checkbox-group/index" {
    import ZnCheckboxGroup from "components/checkbox-group/checkbox-group.component";
    export * from "components/checkbox-group/checkbox-group.component";
    export default ZnCheckboxGroup;
    global {
        interface HTMLElementTagNameMap {
            'zn-checkbox-group': ZnCheckboxGroup;
        }
    }
}
declare module "components/item/item.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnIcon from "components/icon/index";
    import ZnTooltip from "components/tooltip/index";
    /**
     * @summary Used for listing items in a description list. Caption on the right, content on the left.
     * @documentation https://zinc.style/components/item
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     * @dependency zn-tooltip
     *
     * @slot - The default slot. Can either be slotted or use the value attribute
     * @slot actions - Used for adding actions to a zn-item.
     *
     * @csspart base - The items base wrapper
     * @csspart caption - The items caption
     * @csspart icon - The items icon
     */
    export default class ZnItem extends ZincElement {
        static dependencies: {
            'zn-icon': typeof ZnIcon;
            'zn-tooltip': typeof ZnTooltip;
        };
        static styles: CSSResultGroup;
        caption: string;
        description: string;
        stacked: boolean;
        /** A fact in a grid of headline attributes: a small muted caption above the value, without padding. */
        fact: boolean;
        /** A row in a key–value list: a small muted caption beside a right-aligned value, on a compact row. */
        keyValue: boolean;
        /** Shows the value in the monospace font, for identifiers and codes. */
        mono: boolean;
        /** Keeps the value on one line, cutting overflow with an ellipsis. */
        truncate: boolean;
        size: 'small' | 'medium' | 'large';
        editOnHover: boolean;
        helpTooltip: string;
        icon: string;
        value: string;
        inline: boolean;
        grid: boolean;
        noPadding: boolean;
        flush: boolean;
        alignEnd: boolean;
        alignCenter: boolean;
        connectedCallback(): void;
        protected updated(_changedProperties: PropertyValues): void;
        protected _hasContent(): boolean;
        protected _hasRequiredSlot(): boolean;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/item/index" {
    import ZnItem from "components/item/item.component";
    export * from "components/item/item.component";
    export default ZnItem;
    global {
        interface HTMLElementTagNameMap {
            'zn-item': ZnItem;
        }
    }
}
declare module "components/color-select/color-select.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnColorPicker from "components/color-picker/index";
    import ZnDropdown from "components/dropdown/index";
    import ZnIcon from "components/icon/index";
    import ZnOption from "components/option/index";
    import ZnSelect from "components/select/index";
    import type { ZincFormControl } from "internal/zinc-element";
    /**
     * @summary A simple color picker. The dropdown lists color swatches with names, or with `custom` a full colour picker;
     * the closed control shows only the selected color's swatch.
     * @documentation https://zinc.style/components/color-select
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-color-picker
     * @dependency zn-dropdown
     * @dependency zn-icon
     * @dependency zn-option
     * @dependency zn-select
     *
     * @event zn-input - Emitted when the selected color changes.
     * @event zn-clear - Emitted when the clear button is activated.
     *
     * @csspart swatch - The color swatch shown in the closed control.
     * @csspart combobox - The container that wraps the swatch and expand button (forwarded from zn-select).
     * @csspart form-control-help-text - The help text's wrapper (forwarded from zn-select).
     * @csspart form-control-input - The select's wrapper (forwarded from zn-select).
     */
    export default class ZnColorSelect extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-color-picker': typeof ZnColorPicker;
            'zn-dropdown': typeof ZnDropdown;
            'zn-icon': typeof ZnIcon;
            'zn-option': typeof ZnOption;
            'zn-select': typeof ZnSelect;
        };
        select: ZnSelect;
        /** The name of the select. Used for form submission. */
        name: string;
        /** The selected color: a lowercase name such as "red", or with `custom` a `#RRGGBB` colour. Used for form submission. */
        value: string;
        /** Picks any colour from a colour picker instead of the named list. */
        custom: boolean;
        /** With `custom`, the text shown while no colour is set. */
        placeholder: string;
        /** The select's label. */
        label: string;
        /** The select's help text. */
        helpText: string;
        /** Disables the select. */
        disabled: boolean;
        /** Makes the select a required field. */
        required: boolean;
        /** Shows a clear button when a color is selected. */
        clearable: boolean;
        private readonly formControlController;
        private customValidity;
        private pickFormat;
        get validity(): ValidityState;
        get validationMessage(): string;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(message: string): void;
        handleValueChange(): void;
        private handleInput;
        private handleClear;
        private handlePick;
        private handleCustomKeyDown;
        private handleCustomClear;
        private renderCustom;
        protected render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/color-select/index" {
    import ZnColorSelect from "components/color-select/color-select.component";
    export * from "components/color-select/color-select.component";
    export default ZnColorSelect;
    global {
        interface HTMLElementTagNameMap {
            'zn-color-select': ZnColorSelect;
        }
    }
}
declare module "components/button-menu/button-menu.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import type ZnButton from "components/button/index";
    interface CustomButtonWidths {
        button: ZnButton;
        width: number;
    }
    /**
     * @summary Automatically hides buttons in a menu when the screen is too small.
     * @documentation https://zinc.style/components/button-menu
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     * @slot prefix - Controls shown just before the inline buttons, such as a segmented toggle. Their width is kept
     *   free when working out which buttons fit.
     */
    export default class ZnButtonMenu extends ZincElement {
        static styles: CSSResultGroup;
        maxWidth: number;
        containerWidth: number;
        limit: number;
        maxLevel: number;
        iconSize: number;
        noGap: boolean;
        noPadding: boolean;
        private _buttons;
        private _originalButtons;
        private _resizeRafId;
        private _shownCount;
        private _shownTotal;
        private readonly resizeObserver;
        protected firstUpdated(_changedProperties: PropertyValues): Promise<void>;
        watchContainerMaxWidth(): void;
        connectedCallback(): void;
        calculateVisibleButtons(onlyIfChanged?: boolean): void;
        calculateMenuButtons(totalButtons: number, visibleButtons: number, buttons: CustomButtonWidths[]): void;
        private getPrefixWidth;
        private getButtonLabel;
        render(): import("lit-html").TemplateResult<1>;
        addButton(button: ZnButton): void;
        setDynamicButtons(btns: NodeListOf<ZnButton>): void;
        removeButton(id: string): void;
        removeAllButtons(): void;
    }
}
declare module "components/button-menu/index" {
    import ZnButtonMenu from "components/button-menu/button-menu.component";
    export * from "components/button-menu/button-menu.component";
    export default ZnButtonMenu;
    global {
        interface HTMLElementTagNameMap {
            'zn-button-menu': ZnButtonMenu;
        }
    }
}
declare module "components/context-menu/context-menu.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnDropdown from "components/dropdown/index";
    /**
     * @summary Opens a menu where its content is right-clicked.
     * @documentation https://zinc.style/components/context-menu
     * @status experimental
     * @since 2.0
     *
     * @dependency zn-dropdown
     *
     * @slot - The content that opens the menu when right-clicked. A descendant with `context-menu-trigger` also opens it on click.
     * @slot menu - The `zn-menu` to open.
     */
    export default class ZnContextMenu extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-dropdown': typeof ZnDropdown;
        };
        /** Disables the menu, leaving the browser's own context menu. */
        disabled: boolean;
        /** Reflects whether the menu is showing, so the content can keep a highlight while it is. */
        open: boolean;
        dropdown: ZnDropdown;
        private _at;
        private _placement;
        private _openAtPointerDown;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private getMenu;
        /** Opens the menu at a point given in viewport coordinates; `bottom-end` hangs it to the left of the point. */
        showMenu(clientX: number, clientY: number, placement?: 'bottom-start' | 'bottom-end'): Promise<void>;
        hideMenu(): Promise<void>;
        private handleContextMenu;
        private handleKeyDown;
        private findTrigger;
        private handleTriggerPointerDown;
        private handleTriggerClick;
        private focusFirstItem;
        private handleSelect;
        private handleShow;
        private handleHide;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/context-menu/index" {
    import ZnContextMenu from "components/context-menu/context-menu.component";
    export * from "components/context-menu/context-menu.component";
    export default ZnContextMenu;
    global {
        interface HTMLElementTagNameMap {
            'zn-context-menu': ZnContextMenu;
        }
    }
}
declare module "components/slideout/slideout.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    /**
     * @summary Slideouts slide in from the side of the screen to show extra content without leaving the page.
     * @documentation https://zinc.style/components/slideout
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-button
     *
     * @event zn-show - Emitted when the slideout is opens.
     * @event zn-close - Emitted when the slideout is closed.
     * @event {{ source: 'close-button' | 'keyboard' | 'overlay' }} zn-request-close - Emitted when the user attempts to
     * close the slideout by clicking the close button, clicking the overlay, or pressing escape. Calling
     * `event.preventDefault()` will keep the slideout open. Avoid using this unless closing the slideout will result in
     * destructive behavior such as data loss.
     *
     * @slot - The default slot.
     * @slot label - The slideout's label. Alternatively you can use the `label` attribute.
     *
     * @csspart base - The component's base wrapper.
     * @csspart header - The slideout's header. This element wraps the title and header actions.
     * @csspart close-button - The slideout's close button.
     * @csspart close-button__base - The close buttons exported `base` part.
     * @csspart body - The slideout's body.
     *
     * @cssproperty --width - The preferred width of the slideout. Note the slideout will shrink to accommodate smaller screens.
     * @cssproperty --header-spacing - The amount of padding to use for the header.
     * @cssproperty --body-spacing - The amount of padding to use for the body.
     */
    export default class ZnSlideout extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-button': typeof ZnButton;
        };
        private readonly localize;
        private closeWatcher;
        slideout: HTMLDialogElement;
        panel: HTMLElement;
        overlay: HTMLElement;
        /**
         * Indicated whether of not the slideout is open. You can toggle this attribute to show and hide the slideout, or you can
         * use the `show()` and `hide()` methods and this attribute will reflect the slideout's state.
         */
        open: boolean;
        /**
         * The slideout's label as displayed in the header. You should always include a relevant label even when using
         * `no-header`, as it is required for proper accessibility. If you need to display HTML, use the `label` slot instead.
         */
        label: string;
        /**
         * The slideout's trigger element. This is used to open the slideout when clicked. If you do not provide a trigger, you
         * will need to manually open the slideout using the `show()` method.
         */
        trigger: string;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private requestClose;
        private handleCancel;
        private handleNativeClose;
        private addOpenListeners;
        private removeOpenListeners;
        /** Shows the slideout. */
        show(): Promise<void>;
        /** Hides the slideout. */
        hide(): Promise<void>;
        private closeClickHandler;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/slideout/index" {
    import ZnSlideout from "components/slideout/slideout.component";
    export * from "components/slideout/slideout.component";
    export default ZnSlideout;
    global {
        interface HTMLElementTagNameMap {
            'zn-slideout': ZnSlideout;
        }
    }
}
declare module "components/data-table-sort/data-table-sort.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Data table sorts let users pick the field and direction a data table is sorted by.
     * @documentation https://zinc.style/components/data-table-sort
     * @status experimental
     * @since 1.0
     */
    export default class ZnDataTableSort extends ZincElement {
        static styles: CSSResultGroup;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/data-table-sort/index" {
    import ZnDataTableSort from "components/data-table-sort/data-table-sort.component";
    export * from "components/data-table-sort/data-table-sort.component";
    export default ZnDataTableSort;
    global {
        interface HTMLElementTagNameMap {
            'zn-data-table-sort': ZnDataTableSort;
        }
    }
}
declare module "components/action-bar/action-bar.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Action bars put menus on the left and action buttons on the right.
     * @documentation https://zinc.style/components/action-bar
     * @status experimental
     * @since 1.0
     */
    export default class ZnActionBar extends ZincElement {
        static styles: CSSResultGroup;
        private readonly localize;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/action-bar/index" {
    import ZnActionBar from "components/action-bar/action-bar.component";
    export * from "components/action-bar/action-bar.component";
    export default ZnActionBar;
    global {
        interface HTMLElementTagNameMap {
            'zn-action-bar': ZnActionBar;
        }
    }
}
declare module "components/page-nav/page-nav.component" {
    import { type CSSResultGroup } from 'lit';
    import { OverlayScrollbarController } from "internal/overlay-scrollbar";
    import ZnTabs from "components/tabs/index";
    interface PageNavData {
        data: PageNavigation[];
    }
    interface PageNavigation {
        title: string;
        items: PageNavigationItem[];
    }
    interface PageNavigationItem {
        icon?: string;
        label: string;
        uri: string;
    }
    /**
     * @summary Page navs show grouped links for moving between the sections of a page.
     * @documentation https://zinc.style/components/page-nav
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     */
    export default class ZnPageNav extends ZnTabs {
        static styles: CSSResultGroup;
        protected readonly navigationScrollbar: OverlayScrollbarController;
        navigation: PageNavData;
        breadcrumb: string;
        toggleNavigation(): void;
        private handleToggleKeyDown;
        private handleNavigationKeyDown;
        setActiveTab(tabName: string, store: boolean, refresh: boolean, refTab?: string | null): void;
        clickTab(target: HTMLElement, refresh: boolean, close?: boolean): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/page-nav/index" {
    import ZnPageNav from "components/page-nav/page-nav.component";
    export * from "components/page-nav/page-nav.component";
    export default ZnPageNav;
    global {
        interface HTMLElementTagNameMap {
            'zn-page-nav': ZnPageNav;
        }
    }
}
declare module "components/status-indicator/status-indicator.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Circular status indicators.
     * @documentation https://zinc.style/components/status-indicator
     * @status experimental
     * @since 1.0
     */
    export default class ZnStatusIndicator extends ZincElement {
        static styles: CSSResultGroup;
        type: 'success' | 'error' | 'warning' | 'info' | 'disabled';
        /**
         * A secondary status type. When set, the indicator animates between `type`
         * and this colour to represent a status transitioning between two states
         * (e.g. `warning` and `disabled`).
         */
        altType?: 'success' | 'error' | 'warning' | 'info' | 'disabled';
        /** Animates a throbbing glow effect around the indicator. */
        glow: boolean;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/status-indicator/index" {
    import ZnStatusIndicator from "components/status-indicator/status-indicator.component";
    export * from "components/status-indicator/status-indicator.component";
    export default ZnStatusIndicator;
    global {
        interface HTMLElementTagNameMap {
            'zn-status-indicator': ZnStatusIndicator;
        }
    }
}
declare module "components/split-button/split-button.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import type { ZincFormControl } from "internal/zinc-element";
    import type { ZnMenuSelectEvent } from "events/zn-menu-select";
    import type ZnButton from "components/button/index";
    import type ZnDropdown from "components/dropdown/index";
    /**
     * @summary A primary action button joined to a dropdown of related secondary actions.
     * @documentation https://zinc.style/components/split-button
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-dropdown
     * @dependency zn-button-group
     * @dependency zn-button
     *
     * @slot menu - The `<zn-menu>` shown when the caret is clicked.
     * @slot trigger - Replaces the default button group.
     */
    export default class ZnSplitButton extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        private readonly formControlController;
        caption: string;
        href: string;
        name: string;
        value: string;
        defaultValue: string;
        type: string;
        dropdown: ZnDropdown;
        button: ZnButton;
        connectedCallback(): void;
        disconnectedCallback(): void;
        handleMenuItemClick(e: ZnMenuSelectEvent): void;
        handleTriggerClick(): void;
        private _onlyCaret;
        render(): import("lit-html").TemplateResult<1>;
        private renderTriggerSlot;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(message: string): void;
        get validity(): ValidityState;
        get validationMessage(): string;
        private _isButton;
    }
}
declare module "components/split-button/index" {
    import ZnSplitButton from "components/split-button/split-button.component";
    export * from "components/split-button/split-button.component";
    export default ZnSplitButton;
    global {
        interface HTMLElementTagNameMap {
            'zn-split-button': ZnSplitButton;
        }
    }
}
declare module "components/split-input/split-input.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnInput from "components/input/index";
    import ZnOption from "components/option/index";
    import ZnSelect from "components/select/index";
    import type { ZincFormControl } from "internal/zinc-element";
    /** Unit value -> label. */
    export type SplitInputUnits = Record<string, string>;
    /**
     * @summary A value and its unit, e.g. `30 | days`, edited side by side and submitted as one field.
     * @documentation https://zinc.style/components/split-input
     * @status experimental
     * @since 2.0
     *
     * @dependency zn-input
     * @dependency zn-option
     * @dependency zn-select
     *
     * @slot label - The label. Alternatively, you can use the `label` attribute.
     * @slot help-text - Help text below the control. Alternatively, you can use the `help-text` attribute.
     *
     * @event zn-input - Emitted when the amount or unit receives input.
     * @event zn-change - Emitted when the amount or unit is committed.
     *
     * @csspart amount - The amount's `zn-input`.
     * @csspart unit - The unit's `zn-select`.
     *
     * @cssproperty --zn-split-input-unit-width - The width of the unit select. Defaults to fit the widest unit label.
     */
    export default class ZnSplitInput extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-input': typeof ZnInput;
            'zn-option': typeof ZnOption;
            'zn-select': typeof ZnSelect;
        };
        private readonly formControlController;
        private readonly hasSlotController;
        input: ZnInput;
        name: string;
        /** The amount and unit joined by `separator`, e.g. `30d`. Empty while the amount is empty. */
        value: string;
        /** The default value of the form control. Primarily used for resetting the form control. */
        defaultValue: string;
        /** `number` accepts only numbers, honouring `min`, `max` and `step`; `text` accepts any string. */
        type: 'number' | 'text';
        /**
         * The units to choose from, as a value -> label object, an array of values, or space-separated values:
         * `units='{"d":"Days","w":"Weeks"}'`, `units="px rem %"`. A single unit shows as a fixed suffix instead of a select.
         */
        units: SplitInputUnits;
        /** Placed between the amount and the unit in `value`, e.g. a space for `30 days`. */
        separator: string;
        label: string;
        helpText: string;
        placeholder: string;
        size: 'small' | 'medium' | 'large';
        disabled: boolean;
        required: boolean;
        min: number | string;
        max: number | string;
        step: number | 'any';
        private amount;
        private unit;
        get validity(): ValidityState;
        get validationMessage(): string;
        checkValidity(): boolean;
        reportValidity(): boolean;
        setCustomValidity(message: string): void;
        getForm(): HTMLFormElement | null;
        focus(options?: FocusOptions): void;
        protected willUpdate(changed: PropertyValues<this>): void;
        protected updated(changed: PropertyValues<this>): void;
        private compose;
        private handleAmount;
        private handleUnit;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/split-input/index" {
    import ZnSplitInput from "components/split-input/split-input.component";
    export * from "components/split-input/split-input.component";
    export default ZnSplitInput;
    global {
        interface HTMLElementTagNameMap {
            'zn-split-input': ZnSplitInput;
        }
    }
}
declare module "components/content-block/html-text" {
    /** Whether a plain-text body is really HTML source. `<br>` alone doesn't count. */
    export function looksLikeHtml(text: string): boolean;
    /** Plain text of a body that may be HTML source or text holding encoded entities like `&nbsp;`. */
    export function htmlToText(source: string): string;
}
declare module "components/content-block/content-block.component" {
    import ZincElement from "internal/zinc-element";
    import type { PropertyValues } from 'lit';
    interface TextRow {
        lines: string[];
        type: 'reply' | 'text';
        /** `lines` holds a single sanitized HTML string. */
        html?: boolean;
    }
    /**
     * @summary Content blocks show a message from a sender, switchable between its text and HTML versions, with attachments.
     * @documentation https://zinc.style/components/content-block
     * @status experimental
     * @since 1.0
     *
     * @slot attachments - Attachments displayed at the bottom of the content when the block is
     * expanded. Use `zn-chat-message-attachment`, which auto-assigns itself to this slot.
     *
     * @csspart attachments - The attachments row at the bottom of the content.
     * @csspart header-attachments - The attachment count indicator in the header.
     */
    export default class ZnContentBlock extends ZincElement {
        static styles: import("lit").CSSResult;
        time: string;
        sender: string;
        avatar: string;
        outbound: boolean;
        noCollapse: boolean;
        short: boolean;
        defaultDisplay: 'text' | 'html';
        htmlNodes: Node[];
        iframe: Promise<HTMLIFrameElement>;
        private readonly hasSlotController;
        private attachmentCount;
        private _textRows;
        private readonly _footerObserver;
        private _replaceDebounce;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private _handleHeaderKeyDown;
        private _handleReplyKeyDown;
        private _collapseContent;
        private _toggleText;
        private _toggleHtml;
        private _resizeIframe;
        private handleAttachmentsSlotChange;
        private syncAttachmentCount;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        protected render(): import("lit-html").TemplateResult<1>;
        protected truncateText(): string;
        private _handleSlotChange;
        private _debouncedReplace;
        private _replaceImagePlaceholders;
        protected getTextSections(): TextRow[];
        showReply(e: MouseEvent): void;
    }
}
declare module "components/content-block/index" {
    import ZnContentBlock from "components/content-block/content-block.component";
    export * from "components/content-block/content-block.component";
    export default ZnContentBlock;
    global {
        interface HTMLElementTagNameMap {
            'zn-content-block': ZnContentBlock;
        }
    }
}
declare module "components/settings-container/settings-container.component" {
    import { type CSSResultGroup } from 'lit';
    import { type ZnChangeEvent } from "events/zn-change";
    import ZincElement from "internal/zinc-element";
    interface SettingsContainerFilter {
        attribute: string;
        checked: boolean;
        label: string;
        itemSelector?: string;
        toggleAttribute?: string;
    }
    /**
     * @summary Settings containers let users choose which of their items are visible, using filters on item attributes.
     * @documentation https://zinc.style/components/settings-container
     * @status experimental
     * @since 1.0
     *
     * @event zn-show - Emitted when the pull tab panel opens.
     * @event zn-hide - Emitted when the pull tab panel closes.
     *
     * @slot - The default slot.
     * @slot filter - Filter definitions used to toggle visibility of content.
     * @slot dropdown-content - Custom content for the settings panel.
     * @slot tab - Extra content rendered inside the pull tab next to the chevron.
     *
     * An `isolated` `zn-navbar` inside the container switches its filters: selecting a tab hides the items carrying the
     * attribute named by the tab's `tab`, and a tab of `""` shows every item.
     *
     * An item fading out after a filter hides it carries `data-leaving` until it is `hidden`, so styles that react to
     * the visible items (e.g. an empty state) can count it as gone while it leaves.
     */
    export default class ZnSettingsContainer extends ZincElement {
        static styles: CSSResultGroup;
        filters: SettingsContainerFilter[];
        position: 'top-end' | 'top-start' | 'bottom-end' | 'bottom-start';
        storeKey: string;
        noScroll: boolean;
        pullTab: boolean;
        open: boolean;
        /** Hides the settings toggle, for a container whose filters an isolated `zn-navbar` switches. */
        noSettings: boolean;
        private panelExpanded;
        private readonly _mutationObserver;
        private _updateFiltersScheduled;
        private _added;
        private _replacements;
        private _store;
        private _hiddenElements;
        private _fades;
        connectedCallback(): void;
        protected firstUpdated(): void;
        disconnectedCallback(): void;
        private handleDocumentMouseDown;
        private togglePullTab;
        private hidePullTab;
        private handlePanelTransitionEnd;
        private scheduleUpdateFilters;
        private trackAdded;
        private handleContentSlotChange;
        private handleFiltersSlotChange;
        private recomputeFiltersFromSlot;
        private updateSingleFilter;
        updateFilters(): void;
        private handleNavbarSelect;
        private syncNavbars;
        private saveFilters;
        updateFilter(e: ZnChangeEvent): void;
        private animateVisibility;
        private ancestors;
        private groupByTarget;
        private fade;
        private frame;
        private settle;
        render(): import("lit-html").TemplateResult<1>;
        private renderPullTab;
        private getDropdownContent;
    }
}
declare module "components/settings-container/index" {
    import ZnSettingsContainer from "components/settings-container/settings-container.component";
    export * from "components/settings-container/settings-container.component";
    export default ZnSettingsContainer;
    global {
        interface HTMLElementTagNameMap {
            'zn-settings-container': ZnSettingsContainer;
        }
    }
}
declare module "components/filter-container/filter-container.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Filter containers show a search input that hides children whose `data-filter` does not match.
     * @documentation https://zinc.style/components/filter-container
     * @status experimental
     * @since 1.0
     *
     * @slot - The default slot.
     *
     * @csspart bar - The band holding the filter input, which is what sticks when `sticky` is set.
     *
     * @cssproperty --zn-filter-container-sticky-top - How far below the top of the scroll container a `sticky` filter
     * pins. Defaults to 0.
     * @cssproperty --zn-filter-container-sticky-inset - The gap above a `sticky` filter, which its band covers so the input
     * does not shift as it sticks. Defaults to the enclosing zn-sp's padding.
     */
    export default class ZnFilterContainer extends ZincElement {
        static styles: CSSResultGroup;
        attr: string;
        /** Pins the filter input to the top of the scroll container while the items scroll beneath it. */
        sticky: boolean;
        private _filterFrame;
        handleSearchChange(event: Event): void;
        disconnectedCallback(): void;
        private applyFilter;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/filter-container/index" {
    import ZnFilterContainer from "components/filter-container/filter-container.component";
    export * from "components/filter-container/filter-container.component";
    export default ZnFilterContainer;
    global {
        interface HTMLElementTagNameMap {
            'zn-filter-container': ZnFilterContainer;
        }
    }
}
declare module "components/reveal/reveal.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Reveals mask sensitive text and show it on hover or click.
     * @documentation https://zinc.style/components/reveal
     * @status experimental
     * @since 1.0
     *
     * @csspart base - The component's base wrapper.
     *
     * @usage
     * ```html
     * <zn-reveal duration="3000"
     *            initial="******@hotmail.com"
     *            revealed="john.doe@hotmail.com" toggle>
     * </zn-reveal>
     * ```
     */
    export default class ZnReveal extends ZincElement {
        static styles: CSSResultGroup;
        duration: number;
        initial: string;
        revealed: string;
        hideDelay: number;
        /** Disables click-to-toggle so the value is only revealed on hover. Clicks still bubble to the parent. */
        noToggle: boolean;
        /** Nothing is hidden when the revealed value is what's already on show, so there is nothing to reveal. */
        private get _isMasked();
        private _isRevealed;
        private _isToggled;
        private _hideTimer?;
        disconnectedCallback(): void;
        private _clearHideTimer;
        protected handleToggleReveal(): void;
        protected handleKeyDown(e: KeyboardEvent): void;
        protected handleMouseEnter(): void;
        protected handleMouseLeave(): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/reveal/index" {
    import ZnReveal from "components/reveal/reveal.component";
    export * from "components/reveal/reveal.component";
    export default ZnReveal;
    global {
        interface HTMLElementTagNameMap {
            'zn-reveal': ZnReveal;
        }
    }
}
declare module "components/typewriter/typewriter.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Types its text out one character at a time, then shows anything slotted after it. Text that grows by
     * appending, as a stream does, carries on from where typing had reached.
     * @documentation https://zinc.style/components/typewriter
     * @status experimental
     * @since 2.0
     *
     * @event zn-finish - Emitted each time the shown text catches up with the slotted text.
     *
     * @slot - The text to type. Read as plain text.
     * @slot after - Content held back until typing finishes.
     *
     * @csspart base - The typed text wrapper.
     * @csspart caret - The blinking caret shown while typing.
     *
     * @usage
     * ```html
     * <zn-typewriter>Here are the articles that cover deep strike.</zn-typewriter>
     * ```
     */
    export default class ZnTypewriter extends ZincElement {
        static styles: CSSResultGroup;
        /** Milliseconds per character. */
        speed: number;
        /** Longer text types faster so it never takes more than this many milliseconds; appended text gets the same budget. */
        maxDuration: number;
        /** Pads the typed text like a zn-sp, so after-slot content can sit flush beneath it. */
        padded: boolean;
        private _text;
        private _shown;
        private _timer?;
        private _step;
        get done(): boolean;
        disconnectedCallback(): void;
        private _handleSlotChange;
        private _start;
        private _tick;
        private _finish;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/typewriter/index" {
    import ZnTypewriter from "components/typewriter/typewriter.component";
    export * from "components/typewriter/typewriter.component";
    export default ZnTypewriter;
    global {
        interface HTMLElementTagNameMap {
            'zn-typewriter': ZnTypewriter;
        }
    }
}
declare module "components/kanban/modules/kanban-column/kanban-column.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnBadge from "components/badge/index";
    /**
     * @summary A column on a kanban board, holding `zn-kanban-item` cards.
     * @documentation https://zinc.style/components/kanban
     * @status experimental
     * @since 2.0
     *
     * @dependency zn-badge
     *
     * @slot - The column's `zn-kanban-item` cards.
     * @slot actions - Controls shown at the end of the column header.
     *
     * @csspart base - The column.
     * @csspart header - The caption, count, meta and actions row.
     * @csspart count - The number of items in the column.
     * @csspart items - The shaded area the cards sit in and are dropped into.
     */
    export default class ZnKanbanColumn extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-badge': typeof ZnBadge;
        };
        /** Identifies the column in `zn-move` events. */
        value: string;
        caption: string;
        /** Secondary text at the end of the header, such as a column total. */
        meta: string;
        /** A line under the header, such as the rule for entering the column. */
        description: string;
        emptyText: string;
        /** Set by the board on every other column while an item is dragged, to show where it can go. */
        dropZone: boolean;
        /** Set by the board while an item is dragged over the column. */
        dropTarget: boolean;
        private _count;
        private readonly _observer;
        connectedCallback(): void;
        disconnectedCallback(): void;
        get items(): HTMLElement[];
        /** Where the column's cards live: its zn-infinite-scroll when it pages them in, otherwise the column itself. */
        get container(): Element;
        private _countItems;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/kanban/modules/kanban-column/index" {
    import ZnKanbanColumn from "components/kanban/modules/kanban-column/kanban-column.component";
    export * from "components/kanban/modules/kanban-column/kanban-column.component";
    export default ZnKanbanColumn;
    global {
        interface HTMLElementTagNameMap {
            'zn-kanban-column': ZnKanbanColumn;
        }
    }
}
declare module "components/kanban/modules/kanban-item/kanban-item.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary A card on a kanban board that can be dragged between columns.
     * @documentation https://zinc.style/components/kanban
     * @status experimental
     * @since 2.0
     *
     * @slot - The card's content.
     *
     * @csspart base - The card.
     */
    export default class ZnKanbanItem extends ZincElement {
        static styles: CSSResultGroup;
        /** Identifies the item in `zn-move` events. */
        value: string;
        /** Drops the card's padding, for content that brings its own, such as a list row. */
        flush: boolean;
        /** Opens this URL when the card is clicked rather than dragged. */
        href: string;
        dataTarget: string;
        /** Set by the board while the item is being dragged. */
        dragging: boolean;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/kanban/modules/kanban-item/index" {
    import ZnKanbanItem from "components/kanban/modules/kanban-item/kanban-item.component";
    export * from "components/kanban/modules/kanban-item/kanban-item.component";
    export default ZnKanbanItem;
    global {
        interface HTMLElementTagNameMap {
            'zn-kanban-item': ZnKanbanItem;
        }
    }
}
declare module "components/kanban/kanban.component" {
    import { type CSSResultGroup } from 'lit';
    import { OverlayScrollbarController } from "internal/overlay-scrollbar";
    import ZincElement from "internal/zinc-element";
    import ZnKanbanColumn from "components/kanban/modules/kanban-column/index";
    import ZnKanbanItem from "components/kanban/modules/kanban-item/index";
    /**
     * @summary A board of columns whose cards can be dragged from one column to another.
     * @documentation https://zinc.style/components/kanban
     * @status experimental
     * @since 2.0
     *
     * @dependency zn-kanban-column
     * @dependency zn-kanban-item
     *
     * @event {{item: ZnKanbanItem, from: ZnKanbanColumn, to: ZnKanbanColumn, index: number}} zn-move - Emitted when a
     * card is dropped in a new place. Cancel it to put the card back.
     * @event {{status?: number, message?: string}} zn-error - Emitted when `move-uri` refuses a move; the card goes back.
     *
     * @slot - The board's `zn-kanban-column` elements.
     *
     * @csspart base - The scrolling row of columns.
     *
     * @cssproperty --zn-kanban-column-min-width - The narrowest a column gets; the row scrolls sideways once they don't fit.
     * @cssproperty --zn-kanban-column-max-width - The widest a column grows to fill the board.
     * @cssproperty --zn-kanban-column-min-height - The minimum height of each column, so empty ones stay easy to drop on.
     */
    export default class ZnKanban extends ZincElement {
        static styles: CSSResultGroup;
        protected readonly boardScrollbar: OverlayScrollbarController;
        static dependencies: {
            'zn-kanban-column': typeof ZnKanbanColumn;
            'zn-kanban-item': typeof ZnKanbanItem;
        };
        /**
         * Saves each move by submitting a form here with `item`, `from`, `to` and `index`, from each element's `value`. A
         * refused move (an error status or error alert) puts the card back.
         */
        moveUri: string;
        private _scroller;
        private _moreStart;
        private _moreEnd;
        private _dragItem;
        private _origin;
        private _target;
        private readonly _drag;
        private readonly _resize;
        connectedCallback(): void;
        disconnectedCallback(): void;
        firstUpdated(): void;
        get columns(): ZnKanbanColumn[];
        /** Collapses a card out of its column, then removes it. */
        removeItem(item: ZnKanbanItem): Promise<void>;
        private _slide;
        private _slides;
        private _syncScrollEdges;
        private _handlePointerDown;
        private _startDrag;
        private _dragOver;
        private _endDrag;
        private _saveMove;
        private _setTarget;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/kanban/index" {
    import ZnKanban from "components/kanban/kanban.component";
    export * from "components/kanban/kanban.component";
    export default ZnKanban;
    global {
        interface HTMLElementTagNameMap {
            'zn-kanban': ZnKanban;
        }
    }
}
declare module "components/audio-select/audio-select.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import type { ZnChangeEvent } from "events/zn-change";
    interface AudioFile {
        name: string;
        url: string;
    }
    /**
     * @summary Audio selects let users pick an audio file from a menu and preview it.
     * @documentation https://zinc.style/components/audio-select
     * @status experimental
     * @since 1.0
     *
     * @csspart preview - The play/pause preview button.
     */
    export default class ZnAudioSelect extends ZincElement {
        static styles: CSSResultGroup;
        private _isPlaying;
        private readonly _audio;
        value: string;
        label: string;
        placeholder: string;
        files: AudioFile[];
        constructor();
        disconnectedCallback(): void;
        updated(changedProperties: PropertyValues): void;
        stopAudio(): void;
        handleSelectChange(e: ZnChangeEvent): void;
        togglePreview(e: MouseEvent): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/audio-select/index" {
    import ZnAudioSelect from "components/audio-select/audio-select.component";
    export * from "components/audio-select/audio-select.component";
    export default ZnAudioSelect;
    global {
        interface HTMLElementTagNameMap {
            'zn-audio-select': ZnAudioSelect;
        }
    }
}
declare module "components/remarkd-editor/actions" {
    import type { SlashMenuItem } from "components/slash-menu/index";
    export type ActionGroup = 'text' | 'lists' | 'admonitions' | 'blocks' | 'structured' | 'media' | 'objects' | 'breaks' | 'logic' | 'inline';
    /** What an inline action wraps the selection in. `after` defaults to `before`. */
    export interface InlineMark {
        before: string;
        after?: string;
        placeholder?: string;
    }
    /** A shortcut on the platform modifier: Cmd on Apple devices, Ctrl elsewhere. */
    export interface Shortcut {
        key: string;
        shift?: boolean;
    }
    export interface EditorAction {
        /** Stable id, used for toolbar keys and tests. */
        key: string;
        label: string;
        icon: string;
        group: ActionGroup;
        /** Extra search terms for the slash menu, e.g. "bold" finds Strong. */
        keywords?: string[];
        /** Block actions: spliced in as a new block. */
        prefix?: string;
        /** Inline actions: applied to the selection in the open block. */
        inline?: InlineMark;
        /** Where the caret lands within `prefix`. Defaults to the end. */
        caretOffset?: number;
        /** Actions that open their own picker instead of inserting text. */
        opens?: 'image' | 'include' | 'link';
        shortcut?: Shortcut;
    }
    /** Toolbar order, most-used first — the last groups are the first to collapse. */
    export const ACTION_GROUPS: {
        id: ActionGroup;
        label: string;
    }[];
    export const EDITOR_ACTIONS: EditorAction[];
    export function isApple(): boolean;
    export function matchesShortcut(e: KeyboardEvent, shortcut: Shortcut): boolean;
    /** The shortcut as shown to people, e.g. `⌘⇧X` or `Ctrl+Shift+X`. */
    export function shortcutLabel(shortcut: Shortcut): string;
    /** The registry as slash menu entries. Picker actions insert nothing; the menu emits their action id. */
    export function slashItems(actions: EditorAction[]): SlashMenuItem[];
}
declare module "components/remarkd-editor/list-continuation" {
    /** A textarea edit: the new value and where the caret lands in it. */
    export interface TextEdit {
        value: string;
        caret: number;
    }
    /** Whether `line` is a list marker with nothing after it — `- `, `2. `, `- [ ] `, or a bare `::`. */
    export function isEmptyListItem(line: string): boolean;
    /**
     * What Enter does on a list line: continues the list with the next marker, or ends it by
     * clearing the marker of an item that has no text. Null when Enter should just insert a
     * newline — no list line, a selection, or the caret before the marker.
     */
    export function continueList(value: string, start: number, end: number): TextEdit | null;
    /** A textarea edit that keeps a selection: the new value and the selected range in it. */
    export interface RangeEdit {
        value: string;
        start: number;
        end: number;
    }
    /**
     * What Tab (or Shift+Tab when `outdent`) does on the list items the selection touches: nests
     * each one level deeper or shallower, renumbering the ordered items that follow. Null when no
     * list item is touched, so Tab keeps its default. Items already at the limit are left as they
     * are, but the key is still claimed.
     */
    export function indentList(value: string, start: number, end: number, outdent: boolean): RangeEdit | null;
}
declare module "components/remarkd-editor/paste" {
    /**
     * The clipboard as remarkd source, keeping the lists, headings, tables and inline formatting of
     * rich content. Null when a plain-text paste already says the same thing.
     */
    export function pastedRemarkd(data: DataTransfer | null): string | null;
    /** Remarkd source for pasted HTML, or null when it has no formatting to keep. */
    export function htmlToRemarkd(html: string): string | null;
    /** Turns bullet glyphs (as copied from PDFs and slides) into list markers, or null when there are none. */
    export function plainTextToRemarkd(text: string): string | null;
}
declare module "internal/toolbar-overflow" {
    import type { ReactiveController, ReactiveControllerHost } from 'lit';
    interface ToolbarOverflowOptions {
        /** The measurable group elements, in toolbar order. */
        groups: () => HTMLElement[];
        /** The element whose width the groups have to fit inside. */
        container: () => HTMLElement | null | undefined;
        /** Space to keep for the overflow trigger. Defaults to 44px. */
        reserve?: number;
    }
    /**
     * Reports how many leading toolbar groups fit the container, so the host can render the
     * rest into an overflow menu. Two passes: the first ignores the trigger, because when
     * everything fits there is no trigger to make room for.
     */
    export class ToolbarOverflowController implements ReactiveController {
        visibleCount: number;
        private readonly host;
        private readonly options;
        private resizeRafId;
        constructor(host: ReactiveControllerHost & Element, options: ToolbarOverflowOptions);
        hostUpdated(): void;
        private measure;
        private countThatFit;
    }
}
declare module "components/remarkd-editor/remarkd-editor.component" {
    import { type CSSResultGroup, type PropertyValues, type TemplateResult } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnDropdown from "components/dropdown/index";
    import ZnMenu from "components/menu/index";
    import ZnMenuItem from "components/menu-item/index";
    import ZnSlashMenu from "components/slash-menu/index";
    import type { ZincFormControl } from "internal/zinc-element";
    /**
     * @summary A Notion-style block editor for remarkd content. Blocks render inline; click one to edit its source.
     * @documentation https://zinc.style/components/remarkd-editor
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-button
     * @dependency zn-button-group
     * @dependency zn-dropdown
     * @dependency zn-icon
     * @dependency zn-file
     * @dependency zn-menu
     * @dependency zn-menu-item
     * @dependency zn-slash-menu
     *
     * @event zn-input - Emitted on each keystroke while editing a block.
     * @event zn-change - Emitted when a block edit is committed and the value changes.
     *
     * @csspart base - The component's base wrapper.
     * @csspart toolbar - The always-visible block-insert and inline-formatting toolbar.
     * @csspart raw-toggle - The button that switches between the block view and the raw source view.
     * @csspart block - A rendered block wrapper.
     * @csspart rendered - The rendered remarkd output of a block.
     * @csspart conditional - A labelled wrapper for an ifdef/ifndef/ifeval/iftrue/iffalse/ifempty/ifnempty range.
     * @csspart variable - A chip rendered for a document attribute, title, or bracket line.
     * @csspart input - The textarea shown while editing a block.
     * @csspart raw - The full-document textarea shown in raw source mode.
     * @csspart slash-menu - The `zn-slash-menu` opened by typing "/" in an empty block.
     * @csspart image-controls - The caption / alignment / size panel shown when an image block is clicked.
     * @csspart include - The chip rendered in place of an `include::` directive.
     * @csspart include-picker - The inline Include picker opened from the toolbar or "/include".
     *
     * @cssproperty --remarkd-editor-max-height - The tallest the editor grows before its body scrolls. Defaults to `100dvh`.
     * @cssproperty --remarkd-editor-min-height - The shortest the body renders while empty. Defaults to `10rem`.
     */
    export default class ZnRemarkdEditor extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-dropdown': typeof ZnDropdown;
            'zn-menu': typeof ZnMenu;
            'zn-menu-item': typeof ZnMenuItem;
            'zn-slash-menu': typeof ZnSlashMenu;
        };
        private readonly formControlController;
        private readonly slashController;
        private readonly toolbarOverflow;
        private editingDraft;
        private includeRequest;
        private rawEntryValue;
        private suppressValueSync;
        private interactiveGroups;
        private suppressBlurCommit;
        private validationInput;
        private slashMenuElement;
        private blocks;
        private editingIndex;
        /**
         * Lists the blocks most recently inserted here above the rest of the slash menu, remembered in
         * `localStorage` under this key. Leave unset to offer no recently used section.
         */
        slashRecentKey: string;
        /** Renders the slash menu only once it has been needed. */
        private hasSlashMenu;
        private imagePickerIndex;
        private imageEdit;
        private dropIndicator;
        private dragIndex;
        private editShell;
        private rawMode;
        private includeOptions;
        private includeLoadFailed;
        private includePickerIndex;
        private includeQuery;
        private linkPickerOpen;
        private linkQuery;
        private linkResults;
        private linkSearchFailed;
        private linkSelection;
        private linkSearchTimer?;
        private linkSearchToken;
        /** Resolved link targets by reference; a null value is one the app does not know. */
        private linkRefs;
        private linkRefsPending;
        private pendingDragHandle;
        private dragStartX;
        private dragStartY;
        private dragGhost;
        private dragPointerY;
        private autoScrollFrame;
        /** The name of the control, submitted as part of form data. */
        name: string;
        /** The current remarkd source. */
        value: string;
        /** The default value — used when resetting the form. */
        defaultValue: string;
        /** Placeholder shown when the document is empty. */
        placeholder: string;
        /**
         * Endpoint for image uploads — required for image support. Posting the file
         * metadata here must return `{uploadPath, uploadUrl}`; the file is then PUT
         * to `uploadUrl` and the returned `uploadPath` is embedded as the image URL.
         */
        attachmentUrl: string;
        /**
         * Endpoint listing the Includes this document may embed, as
         * `{"items":[{id,title,description,scope,keywords,languages,url}]}`. Labels the
         * chips rendered for `include::` directives and feeds the include picker.
         */
        includeUrl: string;
        /**
         * Endpoint the article link picker searches, as
         * `{"items":[{ref,kind,title,context,status}]}`. Queried with `?q=<term>` as
         * the author types and with `?refs=a,b` to resolve the references a body
         * already carries.
         */
        linkUrl: string;
        /** Adds a toolbar toggle that swaps the block view for the full remarkd source. */
        allowRaw: boolean;
        /** Makes the editor required for form submission. */
        required: boolean;
        /** Makes the editor read-only. */
        readonly: boolean;
        /** Drops the frame and padding, for read-only content shown inside another box. */
        flush: boolean;
        /** Disables the editor. */
        disabled: boolean;
        get validity(): ValidityState;
        get validationMessage(): string;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(message: string): void;
        /** Starts editing the first block, or a new block if the document is empty. */
        focus(): void;
        /** Commits any in-progress block or raw edit. */
        blur(): void;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        protected updated(changedProperties: PropertyValues<this>): void;
        /** Opens the first tab / accordion panel of each newly rendered group; later updates keep what the user picked. */
        private initInteractiveGroups;
        private showTab;
        private toggleAccordion;
        disconnectedCallback(): void;
        handleValueChange(): void;
        handleIncludeUrlChange(): void;
        handleLinkUrlChange(): void;
        /**
         * Splits remarkd source into blocks on blank lines, keeping fenced /
         * delimited containers (``` ==== !!!! .... ---- ____ **** ////) as single blocks.
         */
        private splitBlocks;
        /** `splitBlocks`, plus whether the source ends inside an unclosed container, where a blank line does not split. */
        private scanBlocks;
        private fenceMarker;
        private closesFence;
        private updateBlocks;
        private get editable();
        private handleRenderedClick;
        /** Parses a block that is purely an image (with optional caption/align lines). */
        private parseImageBlock;
        /** Parses a block that is nothing but an include directive. */
        private parseIncludeBlock;
        private serializeImageBlock;
        private toggleCheckbox;
        private startEdit;
        private updateImageEdit;
        private saveImageEdit;
        private closeImageEdit;
        private deleteImageBlock;
        private editImageSource;
        private handleImageControlsKeydown;
        /**
         * The remarkd chrome the editing block should keep, derived from its first
         * line — so a NOTE still looks like a note while its source is edited.
         */
        private computeEditShell;
        private focusInput;
        /**
         * Scrolls the editor's own body to bring `el` into view. Never `scrollIntoView()` and
         * never `focus()` without preventScroll: both walk every scrollable ancestor, and an
         * `overflow: hidden`/`auto` panel around the editor is scrollable too — that shifts a
         * container the user never asked to move.
         */
        private reveal;
        private revealAfterUpdate;
        /**
         * Centres a block added without opening an editor. An image has no height until it
         * loads, so the first pass scrolls against a layout that is still short — the second
         * pass corrects it once the real dimensions are in.
         */
        private revealBlock;
        private addBlockAt;
        private deleteBlock;
        /** Inserts a draft block — committed (or dropped, if left empty) on blur. */
        private insertDraftBlock;
        /**
         * Blur handler for the editing textarea. Re-renders that replace the
         * focused textarea (e.g. Shift+Enter committing and opening the next
         * block) fire blur mid-transition — `suppressBlurCommit` masks those.
         */
        private handleEditBlur;
        /** Commits the in-progress edit; returns the index after the committed parts. */
        private commitEdit;
        private handleDraftInput;
        private handleEditKeydown;
        /** Focuses the rendered block at `index`, clamped to the blocks there are; the add row when there are none. */
        private focusRenderedBlock;
        private moveBlock;
        /**
         * The draft to commit when Enter should finish the block — pressed on a trailing blank line or
         * empty list item, outside any container — with that line dropped. Null otherwise.
         */
        private finishedDraft;
        private isPlainEnter;
        private isListTab;
        private handleRawKeydown;
        /** Whether the block being edited is nothing but the slash command. */
        private isSlashBlock;
        private mountSlashMenu;
        /** Returns false for items the controller should not insert text for. */
        private handleSlashSelect;
        private handleEditPaste;
        /** Pastes rich clipboard content as remarkd source, keeping its lists and formatting. */
        private pasteFormatted;
        private handleDragOver;
        private handleDrop;
        /** The insertion index a drop at `y` maps to, from the rendered block positions. */
        private insertionIndexFromY;
        private handleHandlePointerDown;
        private handleDragPointerMove;
        /**
         * Holding the pointer near a scroll edge keeps the content moving, so a block can
         * be dragged past the visible slice of a long document. Runs per frame rather than
         * per pointermove — a pointer parked at the edge stops emitting moves.
         */
        private stepAutoScroll;
        /** Scrolls the editor body, falling through to the page once the body is at its limit. */
        private autoScroll;
        /** Scroll step for this frame: nothing until the pointer is within `edge` of a boundary. */
        private edgeScrollDelta;
        private handleDragPointerUp;
        private cancelDrag;
        private createDragGhost;
        private moveDragGhost;
        private pickImage;
        private pickInclude;
        /**
         * Opens the picker over the block being edited. The caret range is captured
         * now: the picker's own filter takes focus, so the textarea's selection is
         * gone by the time an option is chosen.
         */
        private pickLink;
        private closeLinkPicker;
        /** Debounced; only the newest response is kept. */
        private searchLinks;
        private closeIncludePicker;
        private insertInclude;
        private closeImagePicker;
        private handleImagePicked;
        private insertImage;
        private uploadImage;
        /**
         * Resolves an app-relative path the way the console's pagelet handler does:
         * an app fragment's URLs sit under the app base, and the console puts the app's
         * `gaid` on the host element. Links rendered here live in the shadow root,
         * where a click retargets to the host, so that handler never sees them — the
         * href has to carry the base itself.
         */
        private appPath;
        private hasIncludeBlock;
        /** Fetches the include list once; every later caller shares the same promise. */
        private loadIncludeOptions;
        /**
         * Resolves the references in the body that have not been resolved yet, so a
         * link whose target is gone can be marked. A failed request records nothing:
         * an unanswered reference is not a broken one.
         */
        private resolveContentLinks;
        private markContentLinks;
        private autosize;
        /**
         * Applies an inline mark to the open block's textarea: wraps the selection, toggles the
         * mark off when it is already wrapped, or inserts a selected placeholder when there is
         * no selection.
         */
        private applyInline;
        /** Writes a programmatic edit to the open block's textarea. Goes through `editingDraft` so `zn-input` still fires. */
        private applyDraftEdit;
        private toggleRawMode;
        private focusRaw;
        /**
         * Raw mode keeps the whole document in one textarea, so the textarea — not
         * the block list — is authoritative while it is open: re-splitting on every
         * keystroke would normalise blank lines out from under the cursor.
         */
        private handleRawInput;
        /**
         * Re-splits the raw source into blocks. Not `updateBlocks` — that only
         * reports a change when the re-join differs from the value, and raw edits
         * have already written straight to the value.
         */
        private commitRaw;
        private handleToolbarInsert;
        private renderImageControls;
        private renderIncludeChip;
        /** A metadata-only block parses to nothing, so show each of its lines as a chip instead. */
        private renderMetaChips;
        /**
         * One shared chip treatment for every metadata line kind — each kind just supplies an
         * icon, a name, and an optional value/state, display-only in all three cases.
         */
        private renderMetaChip;
        /**
         * Wraps `{name}` references so they read as variables rather than literal text. Walks text
         * nodes and skips code, so a brace in a sample stays a brace, and no regex touches markup.
         */
        private markVariables;
        /**
         * A conditional range as a labelled wrapper. The inner content is parsed without the
         * directive lines: evaluating instead would blank the block whenever the flag is not
         * defined in this same block, hiding the author's content while they edit it. It also
         * keeps both halves of an if/else idiom visible — with evaluation you could never see
         * the `ifndef` branch while the `ifdef` condition held. Nesting is handled by
         * `splitConditionalParts`/`renderConditionalWrapper` below, recursively.
         */
        private renderConditional;
        private renderBlock;
        /** Inline marks and the article link both apply into an open block, not a new one. */
        private isActionDisabled;
        /** A picker action with no endpoint configured is not offered at all. */
        private actionAvailable;
        private slashItemAvailable;
        /** Routes a toolbar/menu action to the inline or block insert path — the one place both
         * `renderAction` and `renderMenuAction` call, so the bar and the overflow menu cannot
         * drift out of sync on what a given action actually does. */
        private activateAction;
        /** A single toolbar action button, shared by the toolbar bar and the overflow menu. */
        private renderAction;
        /** The same action, rendered as a menu item for the overflow menu. */
        private renderMenuAction;
        render(): TemplateResult<1>;
        private renderRaw;
        /** The block views, with the inline image picker spliced in when active. */
        private renderBody;
        private renderIncludePicker;
        private renderLinkPicker;
        private insertLink;
        private renderImagePicker;
    }
}
declare module "components/remarkd-editor/index" {
    import ZnRemarkdEditor from "components/remarkd-editor/remarkd-editor.component";
    export * from "components/remarkd-editor/remarkd-editor.component";
    export default ZnRemarkdEditor;
    global {
        interface HTMLElementTagNameMap {
            'zn-remarkd-editor': ZnRemarkdEditor;
        }
    }
}
declare module "components/translations/translations.component" {
    import { type SlashMenuItem } from "components/slash-menu/index";
    import ZincElement from "internal/zinc-element";
    import ZnChip from "components/chip/index";
    import ZnInlineEdit from "components/inline-edit/index";
    import ZnInput from "components/input/index";
    import ZnOption from "components/option/index";
    import ZnRemarkdEditor from "components/remarkd-editor/index";
    import ZnSelect from "components/select/index";
    import ZnTextarea from "components/textarea/index";
    import type { PropertyValues } from 'lit';
    import type { ZincFormControl } from "internal/zinc-element";
    /**
     * @summary Collects one piece of text in several languages, one language at a time.
     * @documentation https://zinc.style/components/translations
     * @status experimental
     * @since 1.0
     *
     * A select above the field chooses the language being edited. Closed, it carries how many languages are translated —
     * `1/5`; open, every language it offers carries a chip saying whether it has a translation of its own or falls back
     * to English. Blank languages fall back to English at render
     * time, so a blank field shows the English text as its placeholder rather than looking empty.
     *
     * The value submitted is a JSON object keyed by language code. A language stays out of it until it is typed into, so
     * browsing the languages does not pad the payload with empty translations.
     *
     * Put several of these in a `zn-translation-group` to have one select drive all of them.
     *
     * @dependency zn-chip
     * @dependency zn-inline-edit
     * @dependency zn-input
     * @dependency zn-option
     * @dependency zn-select
     * @dependency zn-textarea
     *
     * @slot label - The field's label. Alternatively, use the `label` attribute.
     * @slot help-text - Text describing how to fill the field in, shown below it and shared by every language.
     *  Alternatively, use the `help-text` attribute.
     *
     * @event zn-change - Emitted when a translation's value changes.
     * @event zn-input - Emitted when a translation receives input.
     *
     * @csspart form-control - The form control that wraps the label, the language select, the field and the help text.
     * @csspart form-control-label - The label's wrapper.
     * @csspart form-control-input - The wrapper around the field being edited.
     * @csspart form-control-help-text - The help text's wrapper.
     * @csspart language-select - The select that chooses the language being edited.
     */
    export default class ZnTranslations extends ZincElement implements ZincFormControl {
        static styles: import("lit").CSSResult[];
        static dependencies: {
            'zn-chip': typeof ZnChip;
            'zn-inline-edit': typeof ZnInlineEdit;
            'zn-input': typeof ZnInput;
            'zn-option': typeof ZnOption;
            'zn-remarkd-editor': typeof ZnRemarkdEditor;
            'zn-select': typeof ZnSelect;
            'zn-textarea': typeof ZnTextarea;
        };
        private readonly formControlController;
        private readonly hasSlotController;
        /** The name submitted with the form. */
        name: string;
        /** The translations as a JSON object keyed by language code. The mirror of `values` in attribute form. */
        value: string;
        /** The label shown above the field. If you need HTML, use the `label` slot instead. */
        label: string;
        /**
         * Text shown below the field, describing how to fill it in. Applies to every language. If you need HTML, use the
         * `help-text` slot instead.
         */
        helpText: string;
        /** Disables editing in every language. */
        disabled: boolean;
        /** Marks the label required. Validity is not enforced per language. */
        required: boolean;
        /** Removes the component's own padding. */
        flush: boolean;
        /** The control each translation is edited through. */
        inputType: 'text' | 'number' | 'textarea' | 'remarkd';
        /** Rows of the textarea, when `input-type` is `textarea`. */
        textareaRows: number | undefined;
        /** Allows raw HTML blocks, when `input-type` is `remarkd`. */
        allowRaw: boolean;
        /** Where the remarkd editor uploads images, when `input-type` is `remarkd`. */
        attachmentUrl: string;
        /** Where the remarkd editor lists embeddable includes, when `input-type` is `remarkd`. */
        includeUrl: string;
        /** Where the remarkd editor searches link targets, when `input-type` is `remarkd`. */
        linkUrl: string;
        /**
         * Edits the translation through a `zn-inline-edit` — the value reads as text until it is clicked — rather than a
         * plain input or textarea.
         */
        inlineEdit: boolean;
        /**
         * Quick insertions offered by the slash menu on `text` and `textarea` inputs. Accepts a JSON array of items, or
         * the shorthand `Brand name={{BRAND_NAME}}, Support email={{SUPPORT_EMAIL}}`. Every language shares the list.
         */
        slashItems: SlashMenuItem[];
        /** Names of item sets registered with `registerSlashMenuPreset`, comma separated. */
        slashPreset: string;
        /** The characters that open the slash menu. */
        slashTrigger: string;
        /** The name the slash menu's list is announced by. */
        slashHeading: string;
        /** Hides the insertion keys normally shown against the slash menu's items. */
        slashHideKeys: boolean;
        /** Lists the slash menu items most recently chosen here above the rest, remembered under this key. */
        slashRecentKey: string;
        /** Resolves additional slash menu items each time the menu opens. JavaScript only. */
        slashItemsProvider?: (query: string) => SlashMenuItem[] | Promise<SlashMenuItem[]>;
        /**
         * Hides this component's own language select and defers the choice to a parent zn-translation-group. The group sets
         * this on its children itself.
         */
        grouped: boolean;
        /**
         * The languages on offer, as language code to display name — `{"en": "English", "fr": "French"}`. Writing the code
         * as the name (`{"en": "EN"}`) is also accepted. `en` is the language every other one falls back to.
         */
        languages: Record<string, string>;
        /** The translations as an object keyed by language code. The mirror of `value` in property form. */
        values: Record<string, string>;
        /** The serialized translations a form reset restores. Taken from the `value` attribute where there is one. */
        defaultValue: string;
        private _activeLanguage;
        get validity(): ValidityState;
        get validationMessage(): string;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(): void;
        /**
         * Sets the active language externally. Used by zn-translation-group. Browsing to a language does not create a key
         * for it — an untouched language stays absent from `values` so it is not submitted as an empty translation.
         */
        setActiveLanguage(language: string): void;
        /** Returns the currently active language. */
        getActiveLanguage(): string;
        /** Adds a language key to this component's values if not already present. Used by zn-translation-group. */
        addLanguageKey(languageCode: string): void;
        /** Returns all language codes that have values. */
        getValueLanguages(): string[];
        /** Whether the language carries a translation of its own, rather than falling back to English. */
        hasTranslation(language: string): boolean;
        /** The chip shown against a language, in the select's value and against each of its options. */
        private languageState;
        /** The configured name, or the code where `languages` does not name the language. */
        private languageLabel;
        /**
         * `values`, falling back to the `value` attribute it is built from while that is still pending. A parent
         * zn-translation-group syncs its children from its own first update, which runs before theirs, so reading
         * `values` alone would see it empty and overwrite the value the server rendered.
         */
        private pendingValues;
        protected firstUpdated(): void;
        willUpdate(changedProperties: PropertyValues): void;
        /**
         * The select's own change and input events are stopped here: they describe the language being browsed, not the
         * translation being edited, and a consumer listening on zn-translations reads either as a value change.
         */
        private handleLanguageSelect;
        private handleLanguageInput;
        /** The language shown in the field, without touching `values`. */
        private switchLanguage;
        private handleValueUpdate;
        private updateValue;
        private handleKeyDown;
        private handleSubmit;
        /** The control the active language's translation is edited through. */
        private renderField;
        /** Arabic and Hebrew read right to left, so the field's `dir` follows the language being edited. */
        private isRTLLanguage;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/translations/index" {
    import ZnTranslations from "components/translations/translations.component";
    export * from "components/translations/translations.component";
    export default ZnTranslations;
}
declare module "components/key/key.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary A legend key item, typically used alongside charts to label and toggle visibility of data series by category.
     * @documentation https://zinc.style/components/key
     * @status experimental
     * @since 1.0
     *
     * @slot - The description of the key.
     */
    export default class ZnKey extends ZincElement {
        static styles: CSSResultGroup;
        icon: string;
        attribute: string;
        value: string;
        color: 'primary' | 'success' | 'warning' | 'error' | 'info' | 'neutral';
        active: boolean;
        iconSize: number;
        private _handleClick;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/key/index" {
    import ZnKey from "components/key/key.component";
    export * from "components/key/key.component";
    export default ZnKey;
    global {
        interface HTMLElementTagNameMap {
            'zn-key': ZnKey;
        }
    }
}
declare module "components/key-container/key-container.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary A legend container that manages key items, typically used alongside charts to toggle visibility of data series by category.
     * @documentation https://zinc.style/components/key-container
     * @status experimental
     * @since 1.0
     *
     * @slot - The content to be filtered.
     * @slot keys - The key items (zn-key) that define the filters.
     *
     * @event zn-change - Emitted when the set of active keys changes.
     */
    export default class ZnKeyContainer extends ZincElement {
        static styles: CSSResultGroup;
        keysSlot: HTMLSlotElement;
        defaultSlot: HTMLSlotElement;
        position: 'top-end' | 'top-start' | 'bottom-end' | 'bottom-start';
        target: string;
        itemSelector: string;
        filterAttribute: string;
        noScroll: boolean;
        private _hiddenElements;
        private _targetElement;
        connectedCallback(): void;
        firstUpdated(): void;
        private _handleKeyChange;
        private getKeys;
        private updateFilters;
        private itemMatchesKey;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/key-container/index" {
    import ZnKeyContainer from "components/key-container/key-container.component";
    export * from "components/key-container/key-container.component";
    export default ZnKeyContainer;
    global {
        interface HTMLElementTagNameMap {
            'zn-key-container': ZnKeyContainer;
        }
    }
}
declare module "components/animated-button/animated-button.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnIcon from "components/icon/icon.component";
    export default class ZnAnimatedButton extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
        };
        private currentState;
        private errorMessage;
        /** The text to display in the idle state */
        idleText: string;
        /** The text to display in the processing state */
        processingText: string;
        /** The text to display in the success state */
        successText: string;
        /** The text to display in the failure state */
        failureText: string;
        /** The URL to redirect to after successful purchase */
        redirectUrl: string;
        /** Delay in milliseconds before redirecting after success (default: 1500ms) */
        redirectDelay: number;
        /** Delay in milliseconds before resetting from failure state (default: 2000ms) */
        failureResetDelay: number;
        /** Disabled state */
        disabled: boolean;
        /** The name of the form control (required for form submission) */
        name: string;
        /** The value of the form control */
        value: string;
        private resetTimeout?;
        private redirectTimeout?;
        disconnectedCallback(): void;
        private clearTimeouts;
        /** Programmatically trigger the purchase flow */
        purchase(): void;
        /** Set the button to success state manually */
        setSuccess(): void;
        /** Set the button to failure state manually with optional error message */
        setFailure(message?: string): void;
        /** Reset the button to idle state */
        reset(): void;
        private handlePurchase;
        private scheduleRedirect;
        private scheduleReset;
        private handleClick;
        protected render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/animated-button/index" {
    import ZnAnimatedButton from "components/animated-button/animated-button.component";
    export * from "components/animated-button/animated-button.component";
    export default ZnAnimatedButton;
    global {
        interface HTMLElementTagNameMap {
            'zn-animated-button': ZnAnimatedButton;
        }
    }
}
declare module "components/translation-group/translation-group.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZnChip from "components/chip/index";
    import ZnFormGroup from "components/form-group/index";
    import ZnOption from "components/option/index";
    import ZnPanel from "components/panel/panel.component";
    import ZnSelect from "components/select/index";
    /**
     * @summary Puts several zn-translations fields behind one language select, so a whole form's worth of copy is
     *  translated a language at a time.
     * @documentation https://zinc.style/components/translation-group
     * @status experimental
     * @since 1.0
     *
     * The fields sit in a `zn-form-group`, so the caption, help text and the language select share its label column and
     * the fields line up with every other form group around them. Choosing a language switches every child at once, and
     * each child hides its own select while it is in a group — `grouped` is set on them here.
     *
     * The select is searchable. Each option holds its language code as its value, so typing `de` finds German without the
     * code being on show.
     *
     * Closed, the select carries how many target languages are done — `1/5`. Its options each carry a chip aggregated
     * across the children:
     *
     * - `Translated` — every child has a value for it
     * - `Partial` — only some children do
     * - `English` — none do, so all of them fall back to the English text
     *
     * `Empty` replaces the last of those for English itself, which has nothing to fall back to. English counts towards
     * the `n of m` beside the label like any other language.
     *
     * The children own their values; this component only chooses which language is shown and reports on what they hold.
     * It reads them back on every child `zn-change`, so the chips and the count follow an edit as it is typed.
     *
     * Extends `zn-panel`, so `caption`, `flush`, `transparent` and the `footer` slot behave as they do there. Nested
     * inside another panel, add `inline` to drop the chrome and keep the fields aligned with the surrounding form.
     *
     * @dependency zn-chip
     * @dependency zn-form-group
     * @dependency zn-option
     * @dependency zn-select
     *
     * @event zn-language-change - Emitted when the active language changes. Detail: `{ language: string }`.
     *
     * @slot - The `zn-translations` fields the select drives.
     * @slot actions - Buttons for the bottom of the panel, on the white body rather than the grey footer. They sit on
     *  the right, as zinc's form action rows do; `align="start"` moves one to the left. Write them in the order they
     *  should be read — the sides are set by CSS ordering, so markup order is what a keyboard follows.
     * @slot footer - Content displayed in the grey panel footer.
     *
     * @csspart base - The component's base wrapper.
     * @csspart form-group - The form group holding the caption, the language select and the fields.
     * @csspart actions - The row of buttons at the bottom of the body.
     * @csspart language-field - The select that chooses the language every child is editing, in the group's chip slot.
     * @csspart language-select - The select itself.
     */
    export default class ZnTranslationGroup extends ZnPanel {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-chip': typeof ZnChip;
            'zn-form-group': typeof ZnFormGroup;
            'zn-option': typeof ZnOption;
            'zn-select': typeof ZnSelect;
        };
        private readonly _slotController;
        /** The form group's label. An alias for the inherited `caption`, which wins where both are set. */
        label: string;
        /** Sits under the label, above the language select, as help text does in any other form group. */
        helpText: string;
        /**
         * Drops the panel chrome — border, background and padding — so the group reads as a section of the surrounding form
         * rather than a panel of its own. For groups nested inside another panel, where the fields would otherwise sit
         * indented behind a second border.
         */
        inline: boolean;
        /**
         * The select's accessible name. Not shown — the caption is what names the section on screen — but read out by a
         * screen reader, which has nothing else to go on once the visible label is gone.
         */
        languageLabel: string;
        /**
         * The languages on offer, as language code to display name — `{"en": "English", "fr": "French"}`. Writing the code
         * as the name (`{"en": "EN"}`) is also accepted. `en` is the language every other one falls back to. Set on every
         * child, so they do not need their own copy.
         */
        languages: Record<string, string>;
        /** The language every child is currently editing. */
        private _activeLanguage;
        private _form;
        connectedCallback(): void;
        disconnectedCallback(): void;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        protected updated(changedProperties: PropertyValues): void;
        /** The children the select drives. Read live rather than cached, so markup added later is picked up. */
        private getAllTranslations;
        /** Sync grouped state, languages, and active language to all children. */
        private syncChildren;
        /**
         * A language is translated once every child carries a value for it, partial while only some do. The chips and the
         * count are read off the children, so a child's edit has to bring the group back round.
         */
        private languageState;
        /** The configured name, or the code where `languages` does not name the language. */
        private displayName;
        /** Children take their language list from the group, so a change to `languages` has to reach them. */
        private syncChildLanguages;
        private handleSlotChange;
        /** Moves every child onto `lang` and announces it. Does not touch their values. */
        private switchLanguage;
        /**
         * The select's own change and input events describe the language being browsed, not a translation being edited, so
         * they are stopped rather than allowed to reach a consumer listening for a child's value change.
         */
        private handleLanguageSelect;
        private handleLanguageInput;
        /** A child's edit changes which chips the select shows, and the translated count above it. */
        private handleChildChange;
        /**
         * The children restore their own values on the form's reset event without announcing it, and the chips and the
         * count are read off them — so re-read once every listener on that event has run.
         */
        private handleFormReset;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/translation-group/index" {
    import ZnTranslationGroup from "components/translation-group/translation-group.component";
    export * from "components/translation-group/translation-group.component";
    export default ZnTranslationGroup;
    global {
        interface HTMLElementTagNameMap {
            'zn-translation-group': ZnTranslationGroup;
        }
    }
}
declare module "components/translation-grid/translation-grid.component" {
    import { type CSSResultGroup } from 'lit';
    import { OverlayScrollbarController } from "internal/overlay-scrollbar";
    import ZincElement from "internal/zinc-element";
    export type TranslationStatus = 'source' | 'translated' | 'outdated' | 'missing';
    export interface TranslationGridLanguage {
        code: string;
        label: string;
        /** The language's status when there are no `fields`. */
        status?: TranslationStatus;
        /** Where choosing the language goes, such as its translation form. */
        href?: string;
    }
    export interface TranslationGridCell {
        status: TranslationStatus;
        href?: string;
    }
    export interface TranslationGridField {
        key: string;
        label: string;
        /** Each language's cell, keyed by language code. */
        cells: Record<string, TranslationGridCell>;
    }
    /**
     * @summary Shows how far each language's translation has got, with a column per language to choose and enable it,
     * and optionally a row per translated field.
     * @documentation https://zinc.style/components/translation-grid
     * @status experimental
     * @since 1.0
     *
     * @slot - Help text under the legend.
     * @slot enable-{code} - The control that enables the language with that code, such as a `zn-checkbox` in a form.
     *   The Enable row only shows when at least one is given.
     *
     * @csspart base - The component's base wrapper.
     */
    export default class ZnTranslationGrid extends ZincElement {
        static styles: CSSResultGroup;
        protected readonly gridScrollbar: OverlayScrollbarController;
        /** The languages, in column order, as a JSON array of `{code, label, status, href}`. */
        languages: TranslationGridLanguage[];
        /** A row per translated field, as a JSON array of `{key, label, cells}`; without it there is one Translation row. */
        fields: TranslationGridField[];
        /** The code of the language being edited. */
        selected: string;
        /** The key of the field being edited, when there are `fields`. */
        selectedField: string;
        /** Where the language links open, as a console `data-target`; `self` replaces the content they sit in. */
        linkTarget: string;
        /** Names the source in the legend, such as "English changed". */
        sourceLabel: string;
        private _statusLabel;
        private _link;
        private _cell;
        private _rows;
        private _legend;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/translation-grid/index" {
    import ZnTranslationGrid from "components/translation-grid/translation-grid.component";
    export * from "components/translation-grid/translation-grid.component";
    export default ZnTranslationGrid;
    global {
        interface HTMLElementTagNameMap {
            'zn-translation-grid': ZnTranslationGrid;
        }
    }
}
declare module "components/translation-field/translation-field.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary A field's source text beside the control that translates it.
     * @documentation https://zinc.style/components/translation-field
     * @status experimental
     * @since 1.0
     *
     * @slot - The control the translation is written in, such as a `zn-input` with the language code as its prefix.
     * @slot source - The source text, shown read-only.
     * @slot actions - Actions beside the label.
     *
     * @csspart base - The component's base wrapper.
     * @csspart source - The box holding the source.
     */
    export default class ZnTranslationField extends ZincElement {
        static styles: CSSResultGroup;
        label: string;
        /** The source's language code, shown beside it. */
        sourceCode: string;
        /** For source text that runs over several lines, such as a message body. */
        multiline: boolean;
        /** Lines the source up with a control that has a toolbar above it, such as a compact `zn-editor`. */
        offset: boolean;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/translation-field/index" {
    import ZnTranslationField from "components/translation-field/translation-field.component";
    export * from "components/translation-field/translation-field.component";
    export default ZnTranslationField;
    global {
        interface HTMLElementTagNameMap {
            'zn-translation-field': ZnTranslationField;
        }
    }
}
declare module "components/translation-fields/translation-fields.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    import ZnNavbar from "components/navbar/index";
    export type TranslationFieldsLayout = 'split' | 'stacked';
    /**
     * @summary Lays out `zn-translation-field`s with their source beside or above the translation, chosen by the viewer.
     * @documentation https://zinc.style/components/translation-fields
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-button
     * @dependency zn-navbar
     *
     * @event zn-change - Emitted when the viewer changes the layout or hides or shows the source.
     *
     * @slot - The `zn-translation-field`s.
     * @slot actions - Actions level with the layout switch, after the source toggle.
     *
     * @csspart base - The component's base wrapper.
     */
    export default class ZnTranslationFields extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-button': typeof ZnButton;
            'zn-navbar': typeof ZnNavbar;
        };
        layout: TranslationFieldsLayout;
        /** Hides every field's source, leaving only the translations. */
        hideSource: boolean;
        /** Names the source on the hide toggle, such as "Hide English". */
        sourceLabel: string;
        /** Remembers the viewer's layout under this key in `localStorage`; leave empty to forget it. */
        storeKey: string;
        connectedCallback(): void;
        private _choose;
        private _toggleSource;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/translation-fields/index" {
    import ZnTranslationFields from "components/translation-fields/translation-fields.component";
    export * from "components/translation-fields/translation-fields.component";
    export default ZnTranslationFields;
    global {
        interface HTMLElementTagNameMap {
            'zn-translation-fields': ZnTranslationFields;
        }
    }
}
declare module "components/priority-list/priority-list.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import { FormControlController } from "internal/form";
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    import ZnIcon from "components/icon/index";
    import type { ZincFormControl } from "internal/zinc-element";
    export interface PriorityItem {
        key: string;
        priority: number;
    }
    /**
     * @summary A reorderable list where each item receives a numerical priority based on its position. Supports drag-and-drop
     *   and keyboard reordering. Priority values are submitted as form data via hidden inputs.
     *
     * @documentation https://zinc.style/components/priority-list
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-button
     * @dependency zn-icon
     *
     * @slot - The default slot where list items are placed. Each slotted element must have a `value` attribute that
     *   uniquely identifies the item. The component automatically assigns slot names to project each item into the
     *   correct position. The item's position in the list determines its priority (top = `priority-start`, incrementing).
     *   Use `zn-tile` items for titled rows with their own actions. Set `locked` on an item to pin it where it is.
     * @slot action-{value} - Controls shown at the end of the item with that `value`.
     * @slot label - The component's label. Required for proper accessibility. Alternatively, use the `label` attribute.
     * @slot label-tooltip - Used to add text displayed in a tooltip next to the label.
     * @slot help-text - Text that describes how to use the component. Alternatively, use the `help-text` attribute.
     *
     * @event zn-change - Emitted when the order of items changes.
     * @event zn-reorder - Emitted when items are reordered. Call `getPriorityMap()` on the component to get
     *   the updated `{ key: string, priority: number }[]` array.
     *
     * @csspart form-control - The form control wrapper.
     * @csspart form-control-label - The label wrapper.
     * @csspart form-control-input - The input area wrapper.
     * @csspart form-control-help-text - The help text wrapper.
     * @csspart list - The list container.
     * @csspart item - An individual list item row.
     * @csspart drag-handle - The drag handle icon.
     * @csspart priority - The priority number badge.
     * @csspart content - The content area of an item.
     *
     * @cssproperty --zn-priority-list-item-gap - The gap between list items. Defaults to `var(--zn-spacing-2x-small)`.
     * @cssproperty --zn-priority-list-item-padding - The padding inside each item. Defaults to `var(--zn-spacing-small) var(--zn-spacing-medium)`.
     * @cssproperty --zn-priority-list-actions-gap - The gap between an item's slotted actions. Defaults to `var(--zn-spacing-x-small)`.
     * @cssproperty --zn-priority-list-handle-color - The color of the drag handle. Defaults to `var(--zn-color-neutral-500)`.
     * @cssproperty --zn-priority-list-priority-color - The color of the priority number. Defaults to `var(--zn-color-neutral-600)`.
     */
    export default class ZnPriorityList extends ZincElement implements ZincFormControl {
        static dependencies: {
            'zn-button': typeof ZnButton;
            'zn-icon': typeof ZnIcon;
        };
        static styles: CSSResultGroup;
        protected readonly formControlController: FormControlController;
        private readonly hasSlotController;
        private readonly reorderController;
        hiddenInputsContainer: HTMLDivElement;
        /**
         * The name prefix for form submission. Each item generates a hidden input named `{name}[{itemValue}]`
         * with the priority number as its value.
         */
        name: string;
        /**
         * The current ordered list of item keys, reflecting the visual order. This is the source of truth for ordering.
         * Each entry should match a `value` attribute on a slotted child element.
         */
        get value(): string[];
        set value(val: string[]);
        private _value;
        defaultValue: string[];
        /** The item holding the list's single tab stop. */
        private _focusKey;
        /** The component's label. Required for proper accessibility. */
        label: string;
        /** Text that appears in a tooltip next to the label. */
        labelTooltip: string;
        /** Help text that describes how to use the component. */
        helpText: string;
        /**
         * Associates the control with a form by id. The form must be in the same document or shadow root.
         */
        form: string;
        /** The size of the list items. */
        size: 'small' | 'medium' | 'large';
        /** Whether the priority list is disabled. */
        disabled: boolean;
        /** Ensures the form control has a value before allowing submission. */
        required: boolean;
        /** The starting priority number. Defaults to 1. */
        priorityStart: number;
        /** Draws the items as rows divided edge to edge, for a list filling a flush panel; the label is kept for
         * screen readers only. */
        flush: boolean;
        /** Lets a click or Enter select an item as well as drag it, for a list that doubles as navigation. The click is
         * passed on to the item, so a `tab` or link on it acts as if clicked. */
        selectable: boolean;
        /** The selected item's value. An item marked active by zn-tabs takes precedence, so the list follows its tabs. */
        selected: string;
        /** Hides each item's priority number, for lists where the order shows the priority. */
        hidePriority: boolean;
        /** Shows move up and move down buttons on each item. */
        moveButtons: boolean;
        /**
         * When set, the associated form will be submitted with the given action URL whenever items are reordered.
         * If set to an empty string, the form will be submitted using its existing action.
         */
        formAction: string;
        /**
         * A comma-separated list of item keys defining the initial display order.
         * Keys must match the `value` attributes on slotted children.
         * Any slotted items not listed are appended at the end in DOM order.
         */
        order: string;
        /** Gets the validity state object. */
        get validity(): ValidityState;
        /** Gets the validation message. */
        get validationMessage(): string;
        private _itemObserver;
        connectedCallback(): void;
        disconnectedCallback(): void;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        /**
         * Initialize item order from slotted children if no explicit value was provided.
         * If an `order` attribute is set, use it to define the initial order,
         * appending any slotted items not listed in the order at the end.
         */
        private _initializeOrderFromSlot;
        /**
         * Gets all direct children with a `value` attribute (excluding those in reserved slots).
         */
        private _getSlottedItems;
        /**
         * Assigns `slot` attributes to light DOM children based on their `value` attribute,
         * so they project into the correct named slot in the shadow DOM.
         */
        private _assignSlotNames;
        /**
         * Returns the priority map: an array of { key, priority } objects.
         */
        getPriorityMap(): PriorityItem[];
        /**
         * Syncs hidden inputs so form data includes priority values.
         */
        private _syncHiddenInputs;
        private _item;
        /** @internal ReorderHost: the items' keys in order. */
        reorderKeys(): string[];
        /** @internal ReorderHost: renders the items in a new order. */
        applyReorder(keys: string[]): void;
        /** Collapses an item's row out of the list, then removes the item. */
        removeItem(key: string): Promise<void>;
        /** @internal ReorderHost: the row drawn for an item. */
        reorderRow(key: string): HTMLElement | null;
        /** @internal ReorderHost: whether an item is pinned where it is. */
        reorderLocked(key: string): boolean;
        private _handleStep;
        private _selectedKey;
        private _select;
        private _matchClipCorners;
        private _handleItemClick;
        private _handleKeyDown;
        private _handleSlotChange;
        /** Checks for validity but does not show a validation message. */
        checkValidity(): boolean;
        /** Gets the associated form, if one exists. */
        getForm(): HTMLFormElement | null;
        /** Checks for validity and shows the browser's validation message if the control is invalid. */
        reportValidity(): boolean;
        /** Sets a custom validation message. Pass an empty string to restore validity. */
        setCustomValidity(_message?: string): void;
        protected updated(changedProperties: PropertyValues): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/priority-list/index" {
    import ZnPriorityList from "components/priority-list/priority-list.component";
    export * from "components/priority-list/priority-list.component";
    export default ZnPriorityList;
    global {
        interface HTMLElementTagNameMap {
            'zn-priority-list': ZnPriorityList;
        }
    }
}
declare module "components/markdown-editor/markdown-editor.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import type { ZincFormControl } from "internal/zinc-element";
    import type ZnTextarea from "components/textarea/index";
    import ZnPanel from "components/panel/panel.component";
    type ViewMode = 'editor' | 'split' | 'preview';
    /**
     * @summary A markdown editor with live preview, split view, and a fullscreen mode.
     * @documentation https://zinc.style/components/markdown-editor
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-textarea
     * @dependency zn-button
     * @dependency zn-icon
     *
     * @event zn-change - Emitted when the markdown content changes.
     * @event zn-input - Emitted on each keystroke in the editor.
     * @event zn-view-mode-change - Emitted when the user switches between editor / split / preview.
     *
     * @slot label - The editor label. Alternatively, use the `label` attribute.
     * @slot help-text - Help text shown below the editor. Alternatively, use the `help-text` attribute.
     *
     * @csspart base - The component's base wrapper.
     * @csspart toolbar - The toolbar containing the view-mode and fullscreen controls.
     * @csspart editor - The textarea wrapper.
     * @csspart preview - The rendered markdown preview.
     */
    export default class ZnMarkdownEditor extends ZnPanel implements ZincFormControl {
        static styles: CSSResultGroup;
        private readonly formControlController;
        private readonly markdownSlotController;
        private debounceTimer;
        textarea: ZnTextarea;
        previewEl: HTMLDivElement;
        /** The name of the control, submitted as part of form data. */
        name: string;
        /** The current markdown content. */
        value: string;
        /** The default value — used when resetting the form. */
        defaultValue: string;
        /** The control's label. If you need HTML, use the `label` slot. */
        label: string;
        /** Help text displayed below the editor. If you need HTML, use the `help-text` slot. */
        helpText: string;
        /** Placeholder text shown when the editor is empty. */
        placeholder: string;
        /** Number of rows for the textarea. */
        rows: number;
        /** Which view to show. */
        viewMode: ViewMode;
        /**
         * Key used to persist the selected view mode to `localStorage`. Set to an empty string to disable persistence.
         */
        storageKey: string;
        /** Makes the editor required for form submission. */
        required: boolean;
        /** Makes the editor read-only. */
        readonly: boolean;
        /** Disables the editor. */
        disabled: boolean;
        /** Whether the editor is currently expanded to cover its containing positioned ancestor. */
        expanded: boolean;
        get validity(): ValidityState;
        get validationMessage(): string;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(message: string): void;
        /** Sets focus on the editor. */
        focus(options?: FocusOptions): void;
        /** Removes focus from the editor. */
        blur(): void;
        connectedCallback(): void;
        disconnectedCallback(): void;
        protected firstUpdated(_changedProperties: PropertyValues): void;
        private readStoredViewMode;
        private writeStoredViewMode;
        private renderPreview;
        private handleInput;
        private handleChange;
        private handleViewToggle;
        private handleKeyDown;
        private handleExpandToggle;
        handleViewModeChange(): Promise<void>;
        handleValueChange(): Promise<void>;
        handleMarkedReady(): void;
        render(): import("lit-html").TemplateResult<1>;
        markdownHelperBtn(): import("lit-html").TemplateResult<1>;
        private renderViewButton;
    }
}
declare module "components/markdown-editor/index" {
    import ZnMarkdownEditor from "components/markdown-editor/markdown-editor.component";
    export * from "components/markdown-editor/markdown-editor.component";
    export default ZnMarkdownEditor;
    global {
        interface HTMLElementTagNameMap {
            'zn-markdown-editor': ZnMarkdownEditor;
        }
    }
}
declare module "components/flow-builder/flow.types" {
    import type { TemplateResult } from 'lit';
    /** Which steps-panel tab a node type appears under. */
    export type FlowGroup = 'entrypoint' | 'trigger' | 'action' | 'rule';
    /** A single connection point on a node (input or output). */
    export interface FlowPort {
        id: string;
        /** Branch name shown on the wire pill (outputs). */
        label?: string;
        /** Branch configuration (filters / conditions for taking this path), edited via the branch editor. */
        data?: Record<string, unknown>;
    }
    /** A choice in a filter field's operator or value dropdown. */
    export interface FlowFilterOption {
        value: string;
        /** Display text; defaults to the value. */
        label?: string;
    }
    /** One control row of a branch filter (e.g. "[in the last ▾] [6] [month(s) ▾]"). */
    export interface FlowFilterField {
        id: string;
        /** Leading text shown before the controls. */
        label?: string;
        /** The value control. Defaults to 'select' when `options` are given, else 'text'. */
        type?: 'select' | 'number' | 'text';
        /** Operator choices shown before the value (e.g. "at least" / "in the last" / "is equal to"). */
        operators?: FlowFilterOption[];
        /** Value choices for a 'select' field. */
        options?: FlowFilterOption[];
        /** Choices for an adjustable trailing unit dropdown (e.g. day(s) / month(s)); shown instead of `suffix`. */
        units?: FlowFilterOption[];
        /** Trailing unit text (e.g. "time(s)") when the unit isn't adjustable. */
        suffix?: string;
        placeholder?: string;
        /** Initial value when the filter is added to a condition. */
        value?: string | number;
    }
    /** An operator's display label: its own, a well-known default for its value, else the value itself. */
    export function operatorLabel(option: FlowFilterOption): string;
    /** A filter offered by the built-in branch conditions editor. */
    export interface FlowBranchFilter {
        id: string;
        label: string;
        description?: string;
        fields: FlowFilterField[];
    }
    /** One configured condition: a filter plus its per-field operator / value / unit entries. */
    export interface FlowBranchCondition {
        /** The `FlowBranchFilter` id this condition uses. */
        filter: string;
        values: Record<string, {
            operator?: string;
            value?: string | number;
            unit?: string;
        }>;
    }
    /**
     * A branch's full condition set as persisted on the output port's
     * `data.conditions`: the outer array is OR-ed, each inner group AND-ed.
     */
    export type FlowBranchConditions = FlowBranchCondition[][];
    /** Read the conditions persisted on an output port (`port.data.conditions`). */
    export function branchConditions(port: FlowPort): FlowBranchConditions;
    /**
     * Describes a kind of node that can be placed on the canvas. Consumers register
     * these with the builder to extend it — the steps panel and inspector are driven
     * entirely by the registered types, so no library changes are needed to add a
     * new custom component.
     */
    export interface FlowNodeType {
        /** Unique key, persisted on every placed node. */
        type: string;
        label: string;
        /** Steps-panel tab the type is listed under. */
        group: FlowGroup;
        /** Collapsible category within the tab (e.g. "Contacts"). */
        category?: string;
        /** zn-icon `src` (e.g. "mail" or "mail@lu"). */
        icon?: string;
        /** zn-icon `library`, when not encoded in `icon`. */
        iconLibrary?: string;
        /** Accent color for the icon tile / ports — any CSS color. */
        color?: string;
        description?: string;
        /** Input ports. Defaults to a single unlabelled input. Pass `[]` for a trigger. */
        inputs?: FlowPort[];
        /** Output ports. Defaults to a single unlabelled output. e.g. TRUE/FALSE for a split. */
        outputs?: FlowPort[];
        /**
         * The type's branches are the only ones it has: the canvas offers no delete
         * on their pills, and clicking a fully-wired node's output adds nothing.
         * For steps whose branches mirror fixed fields in the consumer's own model
         * (a success / failure / skip triple, say), where an extra or missing branch
         * has nowhere to be stored.
         */
        fixedOutputs?: boolean;
        /** Initial `data` for a freshly placed node. */
        defaultData?: Record<string, unknown>;
        /**
         * Filters offered by the built-in branch conditions editor for this type's
         * output branches (AND/OR groups persisted on the port's `data.conditions`).
         * Ignored when `renderBranchConfig` is set.
         */
        branchFilters?: FlowBranchFilter[];
        /** Renders the inspector body for a selected node of this type. */
        renderConfig?: (node: FlowNodeInstance, update: (data: Record<string, unknown>) => void) => TemplateResult;
        /** Renders the branch editor body (filters / conditions) for one of this type's output branches. */
        renderBranchConfig?: (node: FlowNodeInstance, port: FlowPort, update: (patch: Partial<FlowPort>) => void) => TemplateResult;
    }
    /** A node placed on the canvas. */
    export interface FlowNodeInstance {
        id: string;
        type: string;
        x: number;
        y: number;
        /** Overrides the type label when set. */
        label?: string;
        /** Per-instance input ports; overrides the type's when set (user-configurable). */
        inputs?: FlowPort[];
        /** Per-instance output ports; overrides the type's when set (user-configurable). */
        outputs?: FlowPort[];
        data: Record<string, unknown>;
    }
    export interface FlowEndpoint {
        node: string;
        port: string;
    }
    export interface FlowConnection {
        id: string;
        source: FlowEndpoint;
        target: FlowEndpoint;
    }
    export interface FlowNote {
        id: string;
        x: number;
        y: number;
        text: string;
        width?: number;
        height?: number;
    }
    /** The complete serialisable state of a flow. */
    export interface FlowState {
        nodes: FlowNodeInstance[];
        connections: FlowConnection[];
        notes: FlowNote[];
    }
    export const DEFAULT_INPUT: FlowPort;
    export const DEFAULT_OUTPUT: FlowPort;
    /**
     * Sentinel port id for the extra "+" a fully-connected node always offers.
     * Using it (attaching a stray branch, dropping a step, or moving a node onto it)
     * materialises a real output port on the node first.
     */
    export const NEW_OUTPUT_PORT = "__new__";
    /** Drag-and-drop MIME used to carry a node type id from the steps panel to the canvas. */
    export const FLOW_TYPE_MIME = "application/x-zn-flow-type";
    /**
     * A cached 1×1 transparent image. Pass it to `dataTransfer.setDragImage()` to
     * suppress the browser's default drag image — the builder renders its own
     * in-canvas drop preview instead.
     */
    export function emptyDragImage(): HTMLImageElement;
    /**
     * Fixed node geometry. Cards are a uniform size so the canvas can compute exact
     * port coordinates from a node's position alone — no DOM measurement, which
     * keeps connection rendering and hit-testing reliable under pan/zoom.
     */
    export const NODE_WIDTH = 240;
    export const NODE_HEIGHT = 60;
    /**
     * Horizontal spacing between the branches of a multi-output node. Matches the
     * untangle layer gap (card width + 80) so two sibling children fit side by side
     * directly under their drops — straight downward wires, no elbows.
     */
    export const BRANCH_SPREAD: number;
    export const BUS_OFFSET = 40;
    export const PILL_DROP = 40;
    export const PILL_HEIGHT = 40;
    export const PILL_MAX_WIDTH = 240;
    /** Extra pill height per wrapped line (matches the pill's CSS line-height). */
    export const PILL_LINE_HEIGHT = 20;
    /**
     * Canvas y of a branch pill's top edge. A pill on a wire to a child in the next
     * row down is centred along the run from its node's bottom to the child's top —
     * equal wire above and below. A sole output's wire is a straight stem with no
     * bus to respect, so its pill may rise above the bus line to stay centred; fan
     * branches stop at the bus.
     *
     * A branch reaching past the next row sits right under the bus instead: it
     * reads as belonging to the node it hangs from rather than to whatever it flies
     * over, and it leaves the whole gap below free for the wire to route around
     * what is in the way. Open branches and loop/side wires keep the fixed drop
     * below the bus, where their "+" has room.
     */
    export function branchPillTop(node: Pick<FlowNodeInstance, 'y'>, pillH: number, child?: Pick<FlowNodeInstance, 'y'>, soleOutput?: boolean): number;
    /**
     * Estimated pill box for a branch name: sizes to the text up to the max width,
     * then hard-wraps — the height grows a grid unit per extra line. The pill DOM
     * sizes itself from its content (fixed padding); this estimate drives the wire
     * geometry and collision footprints, so it uses the same ~7.2px/char metric.
     */
    export function pillSize(label: string): {
        w: number;
        h: number;
    };
    /** The grid everything on the canvas snaps to (matches the dotted background). */
    export const GRID_SIZE = 20;
    export function snapToGrid(v: number): number;
    interface Rect {
        x: number;
        y: number;
        w: number;
        h: number;
        /** Clearance this rect claims around itself. */
        m: number;
    }
    /** A function resolving a node type key to its registered type. */
    export type FlowTypeOf = (type: string) => FlowNodeType | undefined;
    /**
     * Canvas x for each of a node's branch drops. Neighbours are spaced by what
     * they actually occupy — two child lanes keep the full spread, while a branch
     * with nothing wired to it needs only its pill — and the run is then shifted so
     * the *wired* branches stay centred on the node. A step that declares branches
     * it is not using therefore still runs straight down, instead of fanning empty
     * lanes across the canvas; and a fully wired fan is spaced exactly as before.
     *
     * Pills never shift sideways to chase their child — the wire into a pill is
     * always a straight vertical, and any lateral offset to the child is taken up
     * by the elbow below the pill (which still enters the child from straight
     * above).
     */
    export function branchDropXs(node: FlowNodeInstance, typeOf: FlowTypeOf, connections?: FlowConnection[]): number[];
    /**
     * The rects a node occupies on the canvas: its card plus each branch-name pill,
     * at the exact positions the canvas draws them.
     */
    export function nodeObstacles(node: FlowNodeInstance, typeOf: FlowTypeOf, nodes: FlowNodeInstance[], connections: FlowConnection[]): Rect[];
    /** Whether two nodes' footprints (cards and branch pills) would overlap. */
    export function nodesCollide(a: FlowNodeInstance, b: FlowNodeInstance, typeOf: FlowTypeOf, nodes: FlowNodeInstance[], connections: FlowConnection[]): boolean;
    /**
     * Whether any of `node`'s branch pills overlap another node's footprint. A
     * pill centres between its node and the connected child, so moving the CHILD
     * moves the pill — drags use this to check the moved node's parents, whose
     * displaced pills could land on a third node.
     */
    export function pillsCollide(node: FlowNodeInstance, typeOf: FlowTypeOf, nodes: FlowNodeInstance[], connections: FlowConnection[]): boolean;
    /** Whether a bare card placed at `pos` would hit any of `node`'s footprint. */
    export function cardCollides(pos: {
        x: number;
        y: number;
    }, node: FlowNodeInstance, typeOf: FlowTypeOf, nodes: FlowNodeInstance[], connections: FlowConnection[]): boolean;
    export const NOTE_WIDTH = 200;
    export const NOTE_HEIGHT = 120;
    export const NOTE_MIN_WIDTH = 120;
    export const NOTE_MIN_HEIGHT = 80;
    /** Canvas-space coordinate of a port anchor on a node of the given size. */
    export function portAnchor(node: Pick<FlowNodeInstance, 'x' | 'y'>, side: 'in' | 'out', index: number, count: number): {
        x: number;
        y: number;
    };
    export function emptyFlowState(): FlowState;
    /** Resolve a type's inputs, falling back to a single default input. */
    export function typeInputs(type: FlowNodeType | undefined): FlowPort[];
    /** Resolve a type's outputs, falling back to a single default output. */
    export function typeOutputs(type: FlowNodeType | undefined): FlowPort[];
    /** A node's effective inputs — its per-instance override, else the type's. */
    export function nodeInputs(node: FlowNodeInstance, type: FlowNodeType | undefined): FlowPort[];
    /** A node's effective outputs — its per-instance override, else the type's. */
    export function nodeOutputs(node: FlowNodeInstance, type: FlowNodeType | undefined): FlowPort[];
    /** A node's first input id, or null when it accepts no inputs (an entrypoint). */
    export function firstInputId(node: FlowNodeInstance, type: FlowNodeType | undefined): string | null;
    /** The connection occupying a given output port, if any. */
    export function connectionAt(state: FlowState, nodeId: string, port: string): FlowConnection | undefined;
    /** Whether an output port has no downstream connection (shows a "+"). */
    export function isOpenOutput(state: FlowState, nodeId: string, port: string): boolean;
    /** All node ids reachable downstream from a node (excluding the node itself). */
    export function descendantIds(state: FlowState, nodeId: string): Set<string>;
    /**
     * Whether connecting `sourceNode`'s output to `targetNode` would create a cycle —
     * i.e. the target is the source itself or already downstream of it. The builder
     * allows loops, but consumers can use this to validate flows that must stay acyclic.
     */
    export function wouldCreateCycle(state: FlowState, sourceNode: string, targetNode: string): boolean;
    /**
     * The connections that close loops: each cycle's back-edge in a DFS forest
     * grown from the roots (every cycle contains exactly one such edge). Used to
     * render loop wires distinctly and to keep the untangle layering acyclic.
     */
    export function loopConnections(nodes: FlowNodeInstance[], connections: FlowConnection[]): Set<FlowConnection>;
}
declare module "components/flow-builder/modules/flow-branch-conditions/flow-branch-conditions.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    import ZnIcon from "components/icon/index";
    import ZnInput from "components/input/index";
    import ZnOption from "components/option/index";
    import ZnSelect from "components/select/index";
    import { type FlowBranchConditions, type FlowBranchFilter } from "components/flow-builder/flow.types";
    /**
     * @summary The built-in branch conditions editor: pick filters from a searchable list, then
     *   combine them into AND groups joined by OR. Rendered by `<zn-flow-builder>`'s branch editor
     *   for node types that declare `branchFilters`; edits are drafted locally and only applied
     *   on Save.
     * @documentation https://zinc.style/components/flow-branch-conditions
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-button
     * @dependency zn-icon
     * @dependency zn-input
     * @dependency zn-option
     * @dependency zn-select
     *
     * @event flow-conditions-save - Emitted on Save with `detail.conditions` (OR groups of AND-ed conditions).
     * @event flow-conditions-cancel - Emitted on Cancel, with the draft discarded.
     *
     * @csspart base - The editor wrapper.
     * @csspart picker - The filter picker (search + list).
     * @csspart conditions - The configured condition groups.
     */
    export default class ZnFlowBranchConditions extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-button': typeof ZnButton;
            'zn-icon': typeof ZnIcon;
            'zn-input': typeof ZnInput;
            'zn-option': typeof ZnOption;
            'zn-select': typeof ZnSelect;
        };
        /** The filters available to build conditions from. */
        filters: FlowBranchFilter[];
        /** The saved conditions being edited; changes stay in a local draft until Save. */
        value: FlowBranchConditions;
        private _draft;
        /** Group index the picker adds into (`_draft.length` starts a new OR group), or null when closed. */
        private _picker;
        private _search;
        /** JSON of the last `value` the draft was built from, so re-renders that pass an
         *  equivalent value (fresh array refs) don't wipe in-progress edits. */
        private _valueJson;
        protected willUpdate(changed: PropertyValues): void;
        private _emit;
        private _save;
        private _cancel;
        private _cloneDraft;
        private _addCondition;
        private _removeCondition;
        private _setField;
        private _renderPicker;
        /**
         * A select's minimum width, sized so its longest label never truncates
         * (estimated per char, plus padding and the chevron). When the row can't
         * fit it, flex-wrap gives the select its own full-width line instead.
         */
        private static _selectMinWidth;
        private _renderField;
        private _renderCondition;
        private _renderConditions;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/flow-builder/modules/flow-branch-conditions/index" {
    import ZnFlowBranchConditions from "components/flow-builder/modules/flow-branch-conditions/flow-branch-conditions.component";
    export * from "components/flow-builder/modules/flow-branch-conditions/flow-branch-conditions.component";
    export default ZnFlowBranchConditions;
    global {
        interface HTMLElementTagNameMap {
            'zn-flow-branch-conditions': ZnFlowBranchConditions;
        }
    }
}
declare module "components/flow-builder/modules/flow-node/flow-node.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    import ZnDropdown from "components/dropdown/index";
    import ZnIcon from "components/icon/index";
    import ZnMenu from "components/menu/index";
    import ZnMenuItem from "components/menu-item/index";
    import { type FlowNodeInstance, type FlowNodeType } from "components/flow-builder/flow.types";
    /**
     * @summary A single node tile on the flow canvas, with input/output ports and a context menu.
     * @documentation https://zinc.style/components/flow-node
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     * @dependency zn-button
     * @dependency zn-dropdown
     * @dependency zn-menu
     * @dependency zn-menu-item
     *
     * @event flow-node-select - Emitted when the node body is clicked.
     * @event flow-node-grab - Emitted on pointerdown of the node body to begin a move (handled by the canvas).
     * @event flow-node-action - Emitted when a context-menu action (delete/duplicate/move) is chosen.
     * @event flow-port-click - An output port was clicked; the canvas starts (or attaches) a branch.
     *
     * @csspart base - The node card wrapper.
     */
    export default class ZnFlowNode extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
            'zn-button': typeof ZnButton;
            'zn-dropdown': typeof ZnDropdown;
            'zn-menu': typeof ZnMenu;
            'zn-menu-item': typeof ZnMenuItem;
        };
        node: FlowNodeInstance;
        type: FlowNodeType;
        selected: boolean;
        error: boolean;
        dragging: boolean;
        /** A stray branch is snapped onto this node — highlight it as the drop target. */
        linkTarget: boolean;
        protected updated(changed: PropertyValues): void;
        private get nodeTitle();
        private get nodeSubtitle();
        private _emit;
        private _onBodyPointerDown;
        private _onBodyKeyDown;
        private _action;
        private _renderPorts;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/flow-builder/modules/flow-node/index" {
    import ZnFlowNode from "components/flow-builder/modules/flow-node/flow-node.component";
    export * from "components/flow-builder/modules/flow-node/flow-node.component";
    export default ZnFlowNode;
    global {
        interface HTMLElementTagNameMap {
            'zn-flow-node': ZnFlowNode;
        }
    }
}
declare module "components/flow-builder/flow-registry" {
    import type { FlowGroup, FlowNodeType } from "components/flow-builder/flow.types";
    /**
     * Holds the set of {@link FlowNodeType}s available to a flow builder. This is
     * the modular extension point: register custom node types here and the steps panel
     * and inspector pick them up automatically.
     */
    export class FlowRegistry {
        private types;
        register(type: FlowNodeType): this;
        registerAll(types: FlowNodeType[]): this;
        get(type: string): FlowNodeType | undefined;
        has(type: string): boolean;
        all(): FlowNodeType[];
        byGroup(group: FlowGroup): FlowNodeType[];
        /** Map of category name -> types, preserving insertion order, for one group. */
        categories(group: FlowGroup): Map<string, FlowNodeType[]>;
        clear(): void;
    }
}
declare module "components/flow-builder/modules/flow-canvas/flow-canvas.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    import ZnFlowNode from "components/flow-builder/modules/flow-node/index";
    import ZnIcon from "components/icon/index";
    import { type FlowConnection, type FlowNodeInstance, type FlowNote } from "components/flow-builder/flow.types";
    import type { FlowRegistry } from "components/flow-builder/flow-registry";
    /**
     * @summary The pannable, zoomable surface that renders flow nodes and the connections between them.
     * @documentation https://zinc.style/components/flow-canvas
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-button
     * @dependency zn-icon
     * @dependency zn-flow-node
     *
     * @event flow-interaction-start - A drag (node/note move or resize) has begun; the builder snapshots for undo.
     * @event flow-change-commit - A drag or operation finished and the state should be persisted/emitted.
     * @event flow-output-assign - A step was dropped on an open output's "+".
     * @event flow-output-move-target - An open output's "+" was chosen as the destination while moving a node.
     * @event flow-link-assign - A stray branch (started from an output's "+") was attached to an existing node.
     * @event flow-wire-pick - An existing wire's "+" was clicked; the builder opens the step picker to insert.
     * @event flow-wire-assign - A step was dropped on a wire's "+" to insert a step.
     * @event flow-branch-pick - A branch pill was clicked; the builder opens the branch editor.
     * @event flow-branch-delete - A branch pill's delete button was clicked; the builder removes the branch.
     * @event flow-undo - The undo toolbar button was pressed.
     * @event flow-redo - The redo toolbar button was pressed.
     * @event flow-add-note - The add-note toolbar button was pressed.
     * @event flow-untangle - The untangle toolbar button was pressed; the builder auto-arranges the nodes.
     * @event flow-note-change - A note's text was edited.
     * @event flow-note-delete - A note was removed.
     *
     * @csspart base - The canvas viewport.
     * @csspart toolbar - The floating toolbar.
     * @csspart bin - The delete drop-zone shown bottom-right while dragging a node or step.
     */
    export default class ZnFlowCanvas extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-button': typeof ZnButton;
            'zn-icon': typeof ZnIcon;
            'zn-flow-node': typeof ZnFlowNode;
        };
        nodes: FlowNodeInstance[];
        connections: FlowConnection[];
        notes: FlowNote[];
        registry: FlowRegistry;
        selectedNodeId: string | null;
        errorNodes: Set<string>;
        /** When set, the canvas is in "move" mode: open "+" slots act as drop targets for this node. */
        movingNodeId: string | null;
        /** The node type being dragged from the steps panel, used to render the drop preview. */
        dragType: string | null;
        /** The branch being edited, as `nodeId:portId` — highlights its pill. */
        selectedBranch: string | null;
        private zoom;
        private panX;
        private panY;
        private drag;
        /** Whether the current drag (node or step) is over the delete bin. */
        private _overBin;
        /** Canvas-space top-left where a step, if dropped now, would be placed. */
        private _dropGhost;
        /** The stray branch being drawn from an output port until it attaches or cancels. */
        private _linking;
        private _linkPos;
        /** The valid node under the cursor while linking — the preview snaps to its input. */
        private _linkTarget;
        /** Last pointer position (client coords) while linking, for edge auto-pan. */
        private _linkClient;
        private _linkScrollRaf;
        private _dragMoved;
        /** Centre the flow when it first arrives; any earlier user interaction opts out. */
        private _viewInitialised;
        connectedCallback(): void;
        disconnectedCallback(): void;
        /**
         * Wheel navigation: scroll pans vertically, side-scroll (or Shift+scroll)
         * pans horizontally, and Ctrl/Cmd+scroll — including trackpad pinch — zooms
         * toward the cursor.
         */
        private _onWheel;
        protected updated(changed: PropertyValues): void;
        private _emit;
        /** Convert a client (screen) coordinate to canvas space, accounting for pan/zoom. */
        screenToCanvas(clientX: number, clientY: number): {
            x: number;
            y: number;
        };
        private _typeFor;
        private _setupWindow;
        private _teardownWindow;
        private _onBackgroundPointerDown;
        private _onNodeGrab;
        /** While linking, a node click attaches the branch — swallow the selection. */
        private _onNodeSelect;
        /**
         * A node's output stem port was clicked. If a branch is already in flight from
         * another node, attach it here; otherwise start one — from the node's first
         * open output if it has one, else as a brand-new branch (materialised by the
         * builder on attach).
         */
        private _onPortClick;
        /**
         * An orphaned branch pill's port was clicked. If a branch from another node
         * is already in flight, attach it to this pill's node; otherwise start a
         * stray branch that continues from this pill.
         */
        private _onBranchPortClick;
        private _startLink;
        private _onLinkPointerMove;
        private _updateLinkFromClient;
        /**
         * While a branch rides the cursor, holding the pointer near (or past) a
         * canvas edge auto-pans in that direction, so the target can be off-screen.
         * Runs per frame until the link attaches or cancels.
         */
        private _linkEdgeScroll;
        private _onLinkKeyDown;
        private _cancelLink;
        private _onPointerMove;
        private _onPointerUp;
        /** Whether a client-space point is over the delete bin. */
        private _binHit;
        private _beginMove;
        /**
         * A node's outputs all leave from a single bottom-centre stem and fan out along a
         * shared horizontal bus — one branch per output. Each branch drops on the source's
         * own side (so fan-in branches from different nodes never stack their pills), then
         * routes to its connected child or ends in a "+" add-point (open).
         */
        private _outputLayout;
        /** Canvas-space anchor of a node's input port for an incoming connection. */
        private _inputAnchor;
        /**
         * Per-connection nudges for elbow horizontals. An elbow runs at the exact
         * midpoint of its gap (equal drop and approach) unless wires to *different*
         * targets would share the same line — those read as a merge, so each
         * conflicting target gets its own grid-step offset. Wires fanning in to the
         * same input keep sharing a line: their join is real.
         */
        private _elbowMidOffsets;
        /**
         * Whether an orthogonal segment passes through any node card (with margin).
         * With `keepApproachClear`, the strip above each card - where incoming arrows
         * land - counts as occupied too: a foreign wire running just over a card's
         * input port reads as connecting to it.
         */
        private _segmentBlocked;
        private _routeClear;
        /**
         * Orthogonal waypoints from a branch exit to a child's input. The wire always
         * enters the input from above (arrow pointing down), and never passes through
         * a node card.
         *
         * The search runs twice: first keeping clear of the strip above every card as
         * well as the cards themselves, then - if the corridor is genuinely too tight
         * for that - clear of the cards alone. Only when nothing at all fits does the
         * wire fall back to the direct line, so a wire drawn over a card now means
         * there was no way around it rather than that the search gave up.
         */
        private _routePoints;
        /**
         * Candidate routes to a child below, tidiest first: the straight drop or the
         * single elbow, then the same elbow on neighbouring lines, then out around
         * whatever sits between the two (the shape a loop-back uses - far more
         * readable than threading a corridor when a wire skips a row it has nothing
         * to do with), and finally a side-step that jogs out and back.
         */
        private _forwardRoutes;
        /**
         * Routes that leave the exit, run down the outside of everything they span
         * vertically, and come back in above the input. Loop-backs always travel this
         * way rather than squeezing through corridors inside the flow; a forward wire
         * uses it when the corridor between it and its child is occupied.
         */
        private _aroundRoutes;
        private static _pathFrom;
        /**
         * Open output slots ("+" add-points) across all nodes — only rendered while
         * they're meaningful targets (dragging a step in, or moving a node). Idle
         * canvases show no stray stubs; branches start from the node's output port.
         */
        private _addPoints;
        /** Midpoint "+" insert-points on each connected branch (hidden while moving). */
        private _wirePoints;
        /** Convert a canvas-space point to screen coordinates (for anchoring popovers). */
        private _screenFromCanvas;
        private _onAddClick;
        private _onWireAddClick;
        private _onViewportDragOver;
        private _onViewportDragLeave;
        private _clearDropGhost;
        private _onAddPointDragOver;
        private _onAddDrop;
        private _onWireDrop;
        private _onBinDragOver;
        private _onBinDragLeave;
        private _onBinDrop;
        private _zoomBy;
        /** Canvas-space bounding box of the whole flow: nodes, branch drops, and notes. */
        private _contentBounds;
        /** Reset zoom and centre the flow in the viewport, zooming out to fit if needed. */
        private _resetView;
        private _viewportCursorClass;
        private _renderConnections;
        /**
         * Output labels (branch names) render as a clickable pill on their branch;
         * hovering slides out a delete button that removes the branch (and its wire).
         * Keyed by node+port so deleting one never hands its DOM (with its hovered,
         * visible delete button) to a different pill — which flickered on screen.
         */
        private _renderBranchPills;
        private _renderAddPoints;
        private _renderWireAddPoints;
        private _renderDropGhost;
        private _startNoteGrab;
        private _startNoteResize;
        private _renderNotes;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/flow-builder/modules/flow-canvas/index" {
    import ZnFlowCanvas from "components/flow-builder/modules/flow-canvas/flow-canvas.component";
    export * from "components/flow-builder/modules/flow-canvas/flow-canvas.component";
    export default ZnFlowCanvas;
    global {
        interface HTMLElementTagNameMap {
            'zn-flow-canvas': ZnFlowCanvas;
        }
    }
}
declare module "components/flow-builder/modules/flow-step-group/flow-step-group.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnCollapsible from "components/collapsible/index";
    /**
     * @summary A collapsible category of `<zn-flow-step>`s inside a `<zn-flow-steps>` (typically a `<zn-tabs>` panel).
     *   Wraps `<zn-collapsible>` for the standard expand/collapse behaviour and spacing.
     * @documentation https://zinc.style/components/flow-step-group
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-collapsible
     *
     * @slot - The group's `<zn-flow-step>`s.
     */
    export default class ZnFlowStepGroup extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-collapsible': typeof ZnCollapsible;
        };
        caption: string;
        /** Start collapsed. Defaults to open. */
        collapsed: boolean;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/flow-builder/modules/flow-step-group/index" {
    import ZnFlowStepGroup from "components/flow-builder/modules/flow-step-group/flow-step-group.component";
    export * from "components/flow-builder/modules/flow-step-group/flow-step-group.component";
    export default ZnFlowStepGroup;
    global {
        interface HTMLElementTagNameMap {
            'zn-flow-step-group': ZnFlowStepGroup;
        }
    }
}
declare module "components/flow-builder/flow-layout" {
    import { type FlowNodeType, type FlowState } from "components/flow-builder/flow.types";
    /** Horizontal gap between node origins within a layer (= BRANCH_SPREAD, so siblings land under their drops). */
    export const LAYOUT_H_GAP: number;
    /**
     * Vertical gap between layers: a 160 card-to-card gap — a centred pill gets 60
     * of wire above and below — keeping the arranged flow compact.
     */
    export const LAYOUT_V_GAP = 220;
    /**
     * "Untangle" auto-layout: assigns every node a position in a layered, top-down
     * flow. Layers come from the longest path back to a root (the graph is a DAG —
     * connects are cycle-guarded), ordering within a layer follows where each node's
     * parents sit (barycenter, respecting the parents' output-port order), and the
     * coordinate passes centre children under the branch anchors they hang from.
     * Returns the new positions; the caller applies them.
     */
    export function untangledPositions(state: FlowState, typeOf: (type: string) => FlowNodeType | undefined): Map<string, {
        x: number;
        y: number;
    }>;
}
declare module "components/flow-builder/flow-builder.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import { OverlayScrollbarController } from "internal/overlay-scrollbar";
    import ZincElement from "internal/zinc-element";
    import ZnFlowBranchConditions from "components/flow-builder/modules/flow-branch-conditions/index";
    import ZnFlowCanvas from "components/flow-builder/modules/flow-canvas/index";
    import ZnFlowStepGroup from "components/flow-builder/modules/flow-step-group/index";
    import ZnIcon from "components/icon/index";
    import ZnInput from "components/input/index";
    import ZnNavbar from "components/navbar/index";
    import ZnTabs from "components/tabs/index";
    import { type FlowNodeType, type FlowState } from "components/flow-builder/flow.types";
    /**
     * @summary A drag-and-drop visual flow builder: steps panel, pan/zoom canvas, and a config inspector.
     * @documentation https://zinc.style/components/flow-builder
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     * @dependency zn-input
     * @dependency zn-tabs
     * @dependency zn-navbar
     * @dependency zn-flow-branch-conditions
     * @dependency zn-flow-canvas
     * @dependency zn-flow-node
     *
     * @event zn-flow-change - Emitted whenever the flow state changes. `event.detail.state` is the new FlowState.
     * @event zn-flow-selection-change - Emitted when the selected node changes. `event.detail.nodeId`.
     * @event zn-flow-connect - Emitted when a connection is created. `event.detail.connection`.
     *
     * @slot - `<zn-flow-step>` type declarations; never displayed, each `group`/`category` routes the
     *   step into the right tab and collapsible grouping of the rendered panel. A step may nest
     *   `<zn-flow-filter>` declarations (each holding `<zn-flow-filter-field>`s, whose operator /
     *   option choices are nested `<zn-flow-operator>` / `<zn-flow-option>` elements) — or set a
     *   `branch-filters` JSON attribute — to drive the built-in branch conditions editor.
     * @slot header-left - Actions shown on the left of the header bar (e.g. Close / Undo All Changes).
     * @slot header-right - Actions shown on the right of the header bar (e.g. Apply Changes).
     * @slot sidebar - Extra right-panel content (status, version history), below the configuration errors.
     *
     * @csspart base - The grid wrapper.
     * @csspart header - The full-width header action bar (only rendered when header slots are filled).
     * @csspart steps - The left steps panel.
     * @csspart inspector - The right panel while a node or branch is selected.
     */
    export default class ZnFlowBuilder extends ZincElement {
        static styles: CSSResultGroup;
        protected readonly stepsScrollbar: OverlayScrollbarController;
        protected readonly inspectorScrollbar: OverlayScrollbarController;
        protected readonly sidebarScrollbar: OverlayScrollbarController;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
            'zn-input': typeof ZnInput;
            'zn-tabs': typeof ZnTabs;
            'zn-navbar': typeof ZnNavbar;
            'zn-flow-branch-conditions': typeof ZnFlowBranchConditions;
            'zn-flow-canvas': typeof ZnFlowCanvas;
            'zn-flow-step-group': typeof ZnFlowStepGroup;
        };
        /** Node types to make available, registered into the internal registry. */
        nodeTypes: FlowNodeType[];
        heading: string;
        subheading: string;
        /** Node ids flagged as having configuration errors (drives the red node styling). */
        errorNodes: string[];
        /**
         * Auto-save the flow to localStorage (1-day TTL). Omit to disable. A bare
         * `auto-save` saves every 5 minutes; a numeric value sets the interval in
         * minutes (`auto-save="5"`). Restore with `restoreAutoSave()`.
         */
        autoSave: number | null;
        /** Optional hint shown beneath each steps-panel tab. */
        entrypointsHint: string;
        triggersHint: string;
        actionsHint: string;
        rulesHint: string;
        private registry;
        private _state;
        private _selectedNodeId;
        /** The output branch open in the branch editor, if any. */
        private _selectedBranch;
        private _search;
        /** The steps-panel tab currently shown; the search only filters this tab. */
        private _activeGroup;
        private readonly _hasSlot;
        /** Side panels tucked away via their edge chevrons. */
        private _stepsCollapsed;
        private _sideCollapsed;
        /** The node being relocated via the MOVE menu action, if any. */
        private _movingNodeId;
        /** The "+" picker popover target (an open output, or a wire to insert into), if open. */
        private _picker;
        /** Where focus goes back to when the picker or branch editor closes. */
        private _focusReturn;
        /** The node type currently being dragged from the steps panel, for the canvas drop preview. */
        private _draggingType;
        private _history;
        private _redo;
        private _seq;
        private _untangleRaf;
        /** Applies the in-flight untangle's final positions; used when it's cut short. */
        private _untangleSettle;
        /**
         * Bumped whenever the state is replaced wholesale (undo / redo / setState) so the
         * guarded renderConfig / renderBranchConfig bodies rebuild against the fresh node
         * objects. Value edits don't bump it — the consumer's config DOM stays in place,
         * which is what lets its inputs commit live without losing focus.
         */
        private _configRevision;
        private get _listeners();
        connectedCallback(): void;
        disconnectedCallback(): void;
        private _autoSaveTimer;
        private _statusTimer;
        private _justSavedTimer;
        /** Guards the restore prompt from re-triggering on restoreAutoSave's own setState. */
        private _restoring;
        /** Epoch of the newest auto-save (also picked up from storage on start). */
        private _lastSavedAt;
        /** Briefly true right after a save — flashes "Auto-saved" in the status pill. */
        private _justSaved;
        /** Re-render clock for the "last saved Xm ago" label. */
        private _statusNow;
        /** A fresh auto-save differing from the loaded flow — offer to restore it. */
        private _restorePrompt;
        /** localStorage key for this builder's auto-saves — its id, else its heading. */
        private get _autoSaveKey();
        private _stopAutoSave;
        private _restartAutoSave;
        /** An empty canvas is never saved — it would clobber a stored flow with nothing. */
        private _autoSaveTick;
        /** The stored auto-save, purging it when past its TTL (or unreadable). */
        private _readAutoSave;
        /** Load the auto-saved flow, if one exists within the 1-day TTL. */
        restoreAutoSave(): boolean;
        /**
         * A flow was just loaded — when a fresh auto-save differs from it, ask the
         * user whether to pick up their draft instead.
         */
        private _offerRestoreIfNewer;
        private _onKeyDown;
        private static _deepActiveElement;
        private _nodeCard;
        private _returnFocus;
        private _closeInspector;
        private _closeBranchEditor;
        protected willUpdate(changed: PropertyValues): void;
        protected firstUpdated(changed: PropertyValues): void;
        private static _parsePorts;
        /** Parse an operator / option list: a JSON array (strings or `{value,label}`) or comma-separated values. */
        private static _parseFilterOptions;
        /**
         * Option list declared as child elements — the tidy form. The element's text
         * is the label; a `value` attribute overrides the stored value:
         * `<zn-flow-operator value="gte">at least</zn-flow-operator>`.
         */
        private static _nestedFilterOptions;
        private static _filterFieldFromEl;
        /**
         * A step's branch filters: the `branch-filters` JSON attribute, or nested
         * `<zn-flow-filter>` declarations each holding `<zn-flow-filter-field>`s.
         */
        private static _parseBranchFilters;
        private _typeFromStep;
        /** Register a FlowNodeType for every slotted <zn-flow-step>. */
        private _registerSlottedTypes;
        registerNodeType(type: FlowNodeType): this;
        registerNodeTypes(types: FlowNodeType[]): this;
        getState(): FlowState;
        setState(next: FlowState): void;
        get value(): string;
        set value(json: string);
        /**
         * The full flow state — nodes with their positions, connections, branch
         * data, and notes — ready for persisting. Lets `JSON.stringify(builder)`
         * serialize the flow directly, e.g. as a POST body.
         */
        toJSON(): FlowState;
        undo: () => void;
        redo: () => void;
        /**
         * Auto-arrange the nodes into evenly spaced layers that follow the flow,
         * animating them into place (wires and pills track them since everything is
         * derived from the node coordinates). Undoable as a single step.
         */
        untangle: () => void;
        private _cancelUntangle;
        private _clone;
        private _pushHistory;
        private _commit;
        /**
         * Drop connections whose endpoints reference ports that no longer exist — e.g.
         * after a user removes a node's output (branch) via its config.
         */
        private _pruneConnections;
        private _syncSelection;
        /** The node + output port of the branch open in the editor, if both still exist. */
        private _branchSelection;
        private _id;
        /**
         * Snap to the grid and, if another node's footprint (card or branch pills)
         * occupies the spot, walk outward in grid-step rings to the nearest free one.
         */
        private _freePosition;
        private _addNode;
        private _deleteNode;
        private _duplicateNode;
        /** Canvas position for a node newly placed off a source node's output. */
        private _positionBelowOutput;
        /**
         * Whether a node refuses the branch being asked of it: a fixed-output type
         * has only the branches it declares, so the "new branch" sentinel has nowhere
         * to go. Checked before the history push, so a refused gesture is a no-op
         * rather than an empty undo step.
         */
        private _refusesBranch;
        /**
         * Resolve an output port id on a node: the "new branch" sentinel materialises a
         * fresh, labelled output port (per-instance), so it exists before connecting.
         */
        private _ensureOutput;
        /**
         * Every connected output is a configurable branch — default its name so the
         * pill renders, however the connection was made (arrow, drop, or move).
         */
        private _ensureBranchLabel;
        /** Create a node and attach it to an open output slot of an existing node. */
        private _addNodeAtOutput;
        /**
         * Wire an open output to an existing node — targets its first input. Fan-in
         * and loops (a branch pointing back to an earlier step) are both allowed;
         * only wiring a node directly to itself is refused.
         */
        private _linkNodeAtOutput;
        /** Insert a new node in the middle of an existing connection (split the wire). */
        private _insertNodeOnWire;
        private _select;
        private _onBranchPick;
        /** Remove an output branch and its wire. Undoable. */
        private _onBranchDelete;
        private _onSelect;
        private _onNodeAction;
        private _onInteractionStart;
        private _onOutputAssign;
        /** A stray branch was attached to an existing node (fan-in). */
        private _onLinkAssign;
        private _onWirePick;
        private _onWireAssign;
        /** Re-attach the node being moved to the chosen open output slot. */
        private _onOutputMoveTarget;
        private _onAddNote;
        private _onNoteChange;
        private _onNoteDelete;
        private _onDragStart;
        private _onDragEnd;
        private _onStepDrag;
        private _onCanvasDragOver;
        private _onCanvasDrop;
        private _renderSteps;
        private _hintFor;
        private _renderStep;
        private _renderStepsContent;
        private _renderStepsPanel;
        private _renderInspector;
        /** Replace one of the node's output ports (per-instance override), keeping its id. */
        private _updateBranch;
        /** Persist the built-in conditions editor's draft onto the branch and close it. Undoable. */
        private _saveBranchConditions;
        private _renderBranchEditor;
        private _renderRightPanel;
        private _renderHeader;
        private _renderSidebar;
        private _renderAutoSaveStatus;
        private _renderRestorePrompt;
        private _renderPicker;
        private _pickType;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/flow-builder/index" {
    import ZnFlowBuilder from "components/flow-builder/flow-builder.component";
    export * from "components/flow-builder/flow-builder.component";
    export * from "components/flow-builder/flow.types";
    export * from "components/flow-builder/flow-registry";
    export default ZnFlowBuilder;
    global {
        interface HTMLElementTagNameMap {
            'zn-flow-builder': ZnFlowBuilder;
        }
    }
}
declare module "components/flow-builder/modules/flow-steps/flow-steps.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnInput from "components/input/index";
    /**
     * @summary A search + scroll wrapper for building a standalone steps panel. Place a standard
     *   `<zn-tabs>` (with a `<zn-navbar slot="top">` and panels of `<zn-flow-step-group>` /
     *   `<zn-flow-step>`) inside it; the search box filters the slotted items.
     * @documentation https://zinc.style/components/flow-steps
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-input
     *
     * @slot - The steps panel content, typically a `<zn-tabs>`.
     *
     * @csspart search - The search input.
     */
    export default class ZnFlowSteps extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-input': typeof ZnInput;
        };
        searchable: boolean;
        searchPlaceholder: string;
        private _search;
        /** Re-applies the filter when zn-tabs moves `selected` to another panel. */
        private _tabObserver;
        connectedCallback(): void;
        disconnectedCallback(): void;
        protected updated(changed: PropertyValues): void;
        /** True when the element isn't tabbed, or sits in the active (selected) tab panel. */
        private _inActiveTab;
        /** Filter the slotted items (and hide emptied groups) by the search term — active tab only. */
        private _applyFilter;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/flow-builder/modules/flow-steps/index" {
    import ZnFlowSteps from "components/flow-builder/modules/flow-steps/flow-steps.component";
    export * from "components/flow-builder/modules/flow-steps/flow-steps.component";
    export default ZnFlowSteps;
    global {
        interface HTMLElementTagNameMap {
            'zn-flow-steps': ZnFlowSteps;
        }
    }
}
declare module "components/flow-builder/modules/flow-step/flow-step.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnIcon from "components/icon/index";
    /**
     * @summary A draggable step in the `<zn-flow-steps>`, representing a registered node type. Drag
     *   it onto the canvas (or a "+" slot) of a `<zn-flow-builder>` to add that step.
     * @documentation https://zinc.style/components/flow-step
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     *
     * @event flow-step-drag - Emitted on dragstart with `detail.type`, so the builder can preview the drop.
     * @event flow-step-drag-end - Emitted on dragend.
     *
     * @slot - The step's label. May also hold `<zn-flow-filter>` declarations (never displayed)
     *   that drive the flow builder's built-in branch conditions editor.
     *
     * @csspart base - The row.
     */
    export default class ZnFlowStep extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
        };
        /** The node type id this item creates when dropped. */
        type: string;
        /** Display label; falls back to the slotted text. Also used as the node's label. */
        label: string;
        icon: string;
        iconLibrary: string;
        color: string;
        description: string;
        /** JSON array of input ports — `""` for a trigger (no input), omit for a single default input. */
        inputs: string;
        /** JSON array of outputs (`"a"` or `{"id","label"}`), e.g. `'[{"id":"true","label":"TRUE"}]'`. Omit for one default output. */
        outputs: string;
        /** The declared outputs are the only branches this step has — none can be deleted or added on the canvas. */
        fixedOutputs: boolean;
        connectedCallback(): void;
        disconnectedCallback(): void;
        protected updated(changed: PropertyValues): void;
        private _onDragStart;
        private _onDragEnd;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/flow-builder/modules/flow-step/index" {
    import ZnFlowStep from "components/flow-builder/modules/flow-step/flow-step.component";
    export * from "components/flow-builder/modules/flow-step/flow-step.component";
    export default ZnFlowStep;
    global {
        interface HTMLElementTagNameMap {
            'zn-flow-step': ZnFlowStep;
        }
    }
}
declare module "components/page-builder/page.types" {
    import type { TemplateResult } from 'lit';
    /** A section placed on a page. */
    export interface PageSection {
        id: string;
        type: string;
        /** Overrides the type label when set (per-instance rename). */
        label?: string;
        /** Section content, keyed by field name (the inspector's `name` attributes). */
        data: Record<string, unknown>;
        /** Slots per row for a container whose type allows a choice; the type's default applies otherwise. */
        columns?: number;
        /** Slot contents for container sections, sized to {@link slotCount}. Empty slots are null. */
        children?: (PageSection | null)[];
    }
    /** The complete serialisable state of a page. Order = render order. */
    export interface PageState {
        sections: PageSection[];
    }
    /**
     * Describes a kind of section that can be placed on a page. Declared via
     * `<template type slot="config">` children or registered programmatically —
     * the palette and inspector are driven entirely by registered types.
     */
    export interface PageSectionType {
        /** Unique key, persisted on every placed section. */
        type: string;
        label: string;
        /** zn-icon `src`. */
        icon?: string;
        iconLibrary?: string;
        /** Accent colour for the icon tile — any CSS colour. */
        color?: string;
        /** Collapsible palette category. */
        category?: string;
        description?: string;
        /** Inspector form markup (from a slotted `<template slot="config">`). */
        configTemplate?: HTMLTemplateElement;
        /** Programmatic inspector body — takes precedence over `configTemplate`. */
        renderConfig?: (section: PageSection, update: (data: Record<string, unknown>) => void) => TemplateResult;
        /**
         * Slots per row on the canvas, and what makes a section a container. Rows are
         * added as they fill, so this is a width and not a capacity. Containers cannot
         * be placed inside other containers.
         */
        slots?: number;
        /** Lower bound of a per-section column count. Defaults to 1 when `slotsMax` is set. */
        slotsMin?: number;
        /** Upper bound of a per-section column count. Its presence is what makes the width editable. */
        slotsMax?: number;
        /** Section type keys allowed in this container's slots. Omit to allow any non-container type. */
        accepts?: string[];
    }
    /** Per-container children beyond this are dropped when external state is applied. */
    export const MAX_SLOTS = 24;
    /**
     * Slots per row for a placed container: its own choice when the type allows one,
     * clamped to the declared bounds, else the type's fixed width.
     */
    export function slotColumns(section: PageSection, type: PageSectionType): number;
    /**
     * How many slots a placed container shows: enough rows to hold every child it
     * already has, plus a fresh row once the last one fills. Empty rows are never
     * offered ahead of being needed, and the total stays within {@link MAX_SLOTS}.
     */
    export function slotCount(section: PageSection, type: PageSectionType): number;
    /** A container section's slot contents, padded/truncated to its slot count. */
    export function sectionChildren(section: PageSection, type: PageSectionType): (PageSection | null)[];
    /** Drag-and-drop MIME carrying a section type id from the palette to the canvas. */
    export const PAGE_TYPE_MIME = "application/x-zn-page-type";
    /** Drag-and-drop MIME carrying a placed section's id when reordering. */
    export const PAGE_SECTION_MIME = "application/x-zn-page-section";
    export function emptyPageState(): PageState;
    /** Unique-enough id for a new section, stable across edits once assigned. */
    export function generateSectionId(): string;
    /**
     * Card summary: the label of the first value chosen from a select, else the first
     * non-empty string value, else the type description. Options win over field order
     * so a tile reads as its linked item however its other fields were filled in.
     */
    export function sectionSummary(section: PageSection, type?: PageSectionType): string;
    /**
     * A cached 1×1 transparent image for `dataTransfer.setDragImage()`. The browser
     * composites its own snapshot of the dragged node onto an opaque surface, which
     * squares off a card's rounded corners; the builder draws its own ghost instead.
     */
    export function emptyDragImage(): HTMLImageElement;
}
declare module "components/page-builder/page-registry" {
    import type { PageSectionType } from "components/page-builder/page.types";
    /**
     * Holds the set of {@link PageSectionType}s available to a page builder.
     * Register custom section types here (or via slotted templates) and the
     * palette and inspector pick them up automatically.
     */
    export class PageSectionRegistry {
        private types;
        register(type: PageSectionType): this;
        registerAll(types: PageSectionType[]): this;
        get(type: string): PageSectionType | undefined;
        has(type: string): boolean;
        all(): PageSectionType[];
        /** Map of category name -> types, preserving insertion order. Uncategorised under ''. */
        categories(): Map<string, PageSectionType[]>;
        clear(): void;
    }
}
declare module "components/page-builder/modules/page-palette-item/page-palette-item.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnIcon from "components/icon/index";
    /**
     * @summary A draggable palette entry in `<zn-page-builder>`, representing a registered
     *   section type. Drag it onto the canvas to add that section. Unlike zn-page-section-card
     *   (host-wired), this element wires its own drag behaviour so it is draggable standalone.
     * @documentation https://zinc.style/components/page-palette-item
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     *
     * @csspart base - The card row.
     */
    export default class ZnPagePaletteItem extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
        };
        /** The section type id this item creates when dropped. */
        type: string;
        label: string;
        description: string;
        icon: string;
        iconLibrary: string;
        color: string;
        connectedCallback(): void;
        disconnectedCallback(): void;
        protected updated(changed: PropertyValues): void;
        private _onDragStart;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/page-builder/modules/page-palette-item/index" {
    import ZnPagePaletteItem from "components/page-builder/modules/page-palette-item/page-palette-item.component";
    export * from "components/page-builder/modules/page-palette-item/page-palette-item.component";
    export default ZnPagePaletteItem;
    global {
        interface HTMLElementTagNameMap {
            'zn-page-palette-item': ZnPagePaletteItem;
        }
    }
}
declare module "components/page-builder/modules/page-section-card/page-section-card.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    import ZnIcon from "components/icon/index";
    /**
     * @summary A section card on the `<zn-page-builder>` canvas: icon tile, label, one-line
     *   summary, and hover actions (duplicate / remove). Purely presentational — the builder
     *   wires up dragging, focus, selection and keyboard handling on the host element.
     * @documentation https://zinc.style/components/page-section-card
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-button
     * @dependency zn-icon
     *
     * @event page-card-duplicate - The duplicate action was clicked (internal; not in the typed event map).
     * @event page-card-remove - The remove action was clicked (internal; not in the typed event map).
     *
     * @csspart base - The card row.
     */
    export default class ZnPageSectionCard extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-button': typeof ZnButton;
            'zn-icon': typeof ZnIcon;
        };
        label: string;
        summary: string;
        icon: string;
        iconLibrary: string;
        color: string;
        selected: boolean;
        /** Set when the section's type has no registered template — renders greyed. */
        unknown: boolean;
        /** Set when the builder pins this section to the page — drops the remove action. */
        locked: boolean;
        protected updated(changed: PropertyValues): void;
        private _action;
        private _actionKeydown;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/page-builder/modules/page-section-card/index" {
    import ZnPageSectionCard from "components/page-builder/modules/page-section-card/page-section-card.component";
    export * from "components/page-builder/modules/page-section-card/page-section-card.component";
    export default ZnPageSectionCard;
    global {
        interface HTMLElementTagNameMap {
            'zn-page-section-card': ZnPageSectionCard;
        }
    }
}
declare module "components/page-builder/page-builder.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import { type PageSection, type PageSectionType, type PageState } from "components/page-builder/page.types";
    import { OverlayScrollbarController } from "internal/overlay-scrollbar";
    import ZincElement from "internal/zinc-element";
    import ZnCollapsible from "components/collapsible/index";
    import ZnIcon from "components/icon/index";
    import ZnInput from "components/input/index";
    import ZnOption from "components/option/index";
    import ZnPagePaletteItem from "components/page-builder/modules/page-palette-item/index";
    import ZnPageSectionCard from "components/page-builder/modules/page-section-card/index";
    import ZnSelect from "components/select/index";
    /**
     * @summary A config-driven page composer: a palette of predefined section types, a linear
     *   canvas of section cards, and an inspector for editing each section's content.
     * @documentation https://zinc.style/components/page-builder
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-collapsible
     * @dependency zn-icon
     * @dependency zn-input
     * @dependency zn-page-palette-item
     * @dependency zn-page-section-card
     *
     * @event zn-page-change - Emitted whenever the page state changes. `event.detail.state` is the new PageState.
     * @event zn-page-selection-change - Emitted when the selected section changes. `event.detail.sectionId`.
     *
     * @slot config - `<template type="…">` declarations; never displayed. Each template's attributes
     *   (type, label, icon, icon-library, color, category, description, slots, accepts) declare a
     *   palette entry and its content declares the inspector form for that type. `slots` makes the
     *   section a container that many slots wide — rows are added as they fill — and `slots-min`/
     *   `slots-max` let each placed section choose its own width; `accepts` is a comma-separated
     *   list of the type keys its slots allow.
     * @slot header-left - Actions shown on the left of the header bar.
     * @slot header-right - Actions shown on the right of the header bar.
     *
     * @csspart base - The grid wrapper.
     * @csspart header - The full-width header action bar (only rendered when header slots are filled).
     * @csspart palette - The left palette panel.
     * @csspart canvas - The centre section-card canvas.
     * @csspart inspector - The right panel while a section is selected.
     * @csspart inspector-header - The inspector's fixed header (icon, section name, type, close).
     * @csspart inspector-body - The inspector's scrolling form area.
     */
    export default class ZnPageBuilder extends ZincElement {
        static styles: CSSResultGroup;
        protected readonly paletteScrollbar: OverlayScrollbarController;
        protected readonly canvasScrollbar: OverlayScrollbarController;
        protected readonly inspectorScrollbar: OverlayScrollbarController;
        static dependencies: {
            'zn-collapsible': typeof ZnCollapsible;
            'zn-icon': typeof ZnIcon;
            'zn-input': typeof ZnInput;
            'zn-option': typeof ZnOption;
            'zn-page-palette-item': typeof ZnPagePaletteItem;
            'zn-page-section-card': typeof ZnPageSectionCard;
            'zn-select': typeof ZnSelect;
        };
        private readonly formControlController;
        /** The name of the control, submitted as a name/value pair with form data. */
        name: string;
        /** Associates the control with a form by id. The form must be in the same document or shadow root. */
        form: string;
        /** The page state as a JSON string. Parsed on set; invalid JSON is ignored with a warning. */
        config: string;
        heading: string;
        subheading: string;
        /**
         * Section type keys that may lead the page, comma separated. The builder hoists an
         * existing section of any of them to the top, or inserts an empty one of the first,
         * and pins it there: it can't be removed, reordered or dragged into a slot, and
         * nothing can be dropped above it. Its content stays fully editable in the
         * inspector, which offers a swap between the allowed types when there is more
         * than one.
         */
        requiredFirst: string;
        /** Section types to make available, registered into the internal registry. */
        sectionTypes: PageSectionType[];
        /** Collapses the left palette. Auto-set when the builder becomes narrow. */
        paletteCollapsed: boolean;
        /** Collapses the inspector while a section is selected. */
        inspectorCollapsed: boolean;
        /**
         * Auto-save the page to localStorage (1-day TTL). Omit to disable. A bare
         * `auto-save` saves every 5 minutes; a numeric value sets the interval in
         * minutes (`auto-save="2"`). Restore with `restoreAutoSave()`.
         */
        autoSave: number | null;
        private registry;
        private _state;
        private _selectedId;
        private _search;
        /** Index of the drop zone whose "+" type picker is open, if any. */
        private _pickerIndex;
        private _dragOverIndex;
        private _draggingId;
        private _dragGhost;
        /** The container slot a drag is currently over, if any. */
        private _slotDragOver;
        /** The container slot whose "+" type picker is open, if any. */
        private _slotPicker;
        /** The stamped config form for the selected section; rebuilt on selection change. */
        private _form;
        private _inspectorWidth;
        private _inspectorWide;
        private readonly _hasSlot;
        private _history;
        private _redoStack;
        /** A deep copy of the current page state. */
        get state(): PageState;
        /** Replaces the page state wholesale (does not emit zn-page-change). */
        set state(next: PageState);
        /** The page state as a JSON string — the value submitted with form data. */
        get value(): string;
        /** Replaces the page state from a JSON string (does not emit zn-page-change). */
        set value(next: string);
        /** The serialised state of the last externally loaded page — restored on form reset. */
        defaultValue: string;
        /** Gets the validity state object. */
        get validity(): ValidityState;
        /** Gets the validation message. */
        get validationMessage(): string;
        /** Checks for validity but does not show a validation message. */
        checkValidity(): boolean;
        /** Gets the associated form, if one exists. */
        getForm(): HTMLFormElement | null;
        /** Checks for validity and shows the browser's validation message if the control is invalid. */
        reportValidity(): boolean;
        /** Sets a custom validation message. Pass an empty string to restore validity. */
        setCustomValidity(_message?: string): void;
        handleConfigChange(): void;
        handleRequiredFirstChange(): void;
        handleSectionTypesChange(): void;
        registerSectionType(type: PageSectionType): this;
        registerSectionTypes(types: PageSectionType[]): this;
        /**
         * Auto-collapses the palette when the builder crosses into narrow — only on the
         * crossing, so re-expanding while narrow stays a user choice.
         */
        private _wasNarrow;
        private _resizeObserver;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private _autoSaveTimer;
        private _statusTimer;
        private _justSavedTimer;
        /** Guards the restore prompt from re-triggering on restoreAutoSave's own state install. */
        private _restoring;
        /** Epoch of the newest auto-save (also picked up from storage on start). */
        private _lastSavedAt;
        /** Briefly true right after a save — flashes "Auto-saved" in the status pill. */
        private _justSaved;
        /** Re-render clock for the "last saved Xm ago" label. */
        private _statusNow;
        /** A fresh auto-save differing from the loaded page — offer to restore it. */
        private _restorePrompt;
        /** localStorage key for this builder's auto-saves — its id, else its heading. */
        private get _autoSaveKey();
        private _stopAutoSave;
        private _restartAutoSave;
        /** An empty page is never saved — it would clobber a stored page with nothing. */
        private _autoSaveTick;
        /** The stored auto-save, purging it when past its TTL (or unreadable). */
        private _readAutoSave;
        /** Load the auto-saved page, if one exists within the 1-day TTL. */
        restoreAutoSave: () => boolean;
        /**
         * A page was just loaded — when a fresh auto-save differs from it, ask the
         * user whether to pick up their draft instead.
         */
        private _offerRestoreIfNewer;
        protected willUpdate(changed: PropertyValues): void;
        protected firstUpdated(changed: PropertyValues): void;
        private _typeFromTemplate;
        /**
         * `slots="N"` is a container N slots wide; adding `slots-max` lets each placed
         * section choose its own width between `slots-min` (1 by default) and that. A
         * width past the slot cap would leave a container with no usable row, so an
         * out-of-bounds bound is ignored rather than honoured.
         */
        private _slotsFromAttributes;
        private _registerSlottedTemplates;
        /** Normalises and installs an externally provided state; resets selection. */
        private _applyExternalState;
        /**
         * Id of the section pinned to the top of the page, or null when `required-first`
         * is unset. Derived from the state rather than stored on it, so nothing about the
         * lock leaks into the persisted config.
         */
        private get _pinnedId();
        /** The types `required-first` allows to lead the page, in the order given. */
        private get _requiredFirstTypes();
        private _isPinned;
        /**
         * Whether the pinned section may be removed: only while another section can take
         * the lead in its place, so the page is never left without one. It stays undraggable
         * either way — the replacement arrives by removing this one, not by reordering.
         */
        private get _canUnpin();
        /** Lowest top-level index a section may be added or moved to. */
        private get _firstFreeIndex();
        /**
         * Sections reordered so `required-first` leads the page: an existing section of an
         * allowed type is hoisted to the front, otherwise an empty one of the first type is
         * prepended. Returns the
         * argument unchanged when there is nothing to do, so callers can compare by identity.
         */
        private _requireFirst;
        /** Finds a section by id, searching top-level sections and slotted children. */
        private _findSection;
        /** New sections array with the section patched wherever it lives (top level or slot). */
        private _patchSection;
        /** Detaches a section wherever it lives: removed from the top level, or its slot nulled. */
        private _extract;
        /** Installs a new state from a user edit and notifies listeners. */
        private _commit;
        private _selectedSection;
        private _select;
        private _pushHistory;
        undo: () => void;
        redo: () => void;
        /** Adds a section of a registered type at `index` (default: end). Returns null for unknown types. */
        addSection(type: string, index?: number): PageSection | null;
        /** Adds a new section of a registered type into a container's slot. Returns null if not allowed. */
        addSectionToSlot(type: string, containerId: string, slotIndex: number): PageSection | null;
        /**
         * Sets how many slots per row a container whose type allows a choice lays out,
         * clamped to the declared bounds. Children keep their order and reflow into the
         * new width, so nothing is lost by narrowing one.
         */
        setSectionColumns(id: string, columns: number): void;
        /**
         * Snaps the field back to the width the container will use. A re-render alone
         * would not: once the state already sits at a bound, an out-of-range entry
         * changes nothing to re-render from.
         */
        private _onColumnsEntered;
        private _removeSection;
        private _duplicateSection;
        /**
         * Hands focus to a card, moving it off the action button that was just used.
         * Cards render unkeyed, so focus left behind stays with the original card's
         * element and keeps its hover actions showing after the pointer leaves.
         */
        private _focusCard;
        private _blurActiveCard;
        /** Moves a section (top-level or slotted) to a top-level position. */
        private _moveSection;
        /**
         * Moves a section into a container's slot. Dropping onto an occupied slot swaps
         * the two children (slot-to-slot reordering); top-level sections and containers
         * only enter empty slots / never enter slots respectively.
         */
        private _moveToSlot;
        private _onCardDragStart;
        private _ghostEl;
        /** Where in the card the pointer grabbed it, so the ghost keeps that grip. */
        private _ghostGrip;
        /** The host's viewport origin; the ghost is positioned against the host. */
        private _ghostOrigin;
        private _startGhost;
        private _onGhostDragOver;
        private _onGhostDrop;
        private _onGhostDragLeave;
        private _moveGhost;
        private _endGhost;
        private _renderDragGhost;
        /** Whether a drag carries one of the builder's own payloads. */
        private _isPageDrag;
        private _onSlotDragOver;
        private _onSlotDrop;
        private _onZoneDragOver;
        private _onZoneDrop;
        private _onCanvasDragOver;
        private _onCanvasDrop;
        private _onCardKeydown;
        private _renderPalette;
        private _renderPaletteItem;
        private _renderAutoSaveStatus;
        private _renderRestorePrompt;
        private _renderCanvas;
        /** The one card template both the page list and slot cells render. */
        private _renderSectionCard;
        private _renderCard;
        private _renderSlot;
        /** Types allowed in a container's slots: non-containers, filtered by its accepts list. */
        private _slotTypes;
        private _focusFirstPickerItem;
        /** The one type-picker template both drop zones and slot cells render. */
        private _renderTypePicker;
        private _renderDropZone;
        /**
         * Clones the selected type's config template into a live form and prefills each
         * `[name]` control from the section's data. The element is rendered directly by
         * Lit (`${this._form}`) so user-entered values survive unrelated re-renders.
         */
        private _buildInspectorForm;
        private _isBooleanControl;
        /** Handles change/input events bubbling from stamped form controls. */
        private _onInspectorInput;
        private _updateSectionData;
        /**
         * Retypes the pinned section, keeping its id, name and data so the copy shared by
         * the allowed types survives; keys the new type has no field for stay unread. The
         * inspector form is stamped from the type's template, so it is rebuilt by hand —
         * selection has not changed.
         */
        private _swapPinnedType;
        private _renameSection;
        /** Width the inspector may be dragged to, against the builder's own width. */
        private _clampInspector;
        private _inspectorRect;
        private _onResizeStart;
        private _onResizeKey;
        /** Offered on the pinned section alone, and only where there is another type to take. */
        private _renderSwapControl;
        private _renderInspector;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/page-builder/index" {
    import ZnPageBuilder from "components/page-builder/page-builder.component";
    export * from "components/page-builder/page-builder.component";
    export * from "components/page-builder/page.types";
    export * from "components/page-builder/page-registry";
    export default ZnPageBuilder;
    global {
        interface HTMLElementTagNameMap {
            'zn-page-builder': ZnPageBuilder;
        }
    }
}
declare module "components/preview-frame/preview-frame.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    const DEVICE_WIDTHS: {
        readonly desktop: "100%";
        readonly tablet: "768px";
        readonly mobile: "390px";
    };
    export type PreviewFrameDevice = keyof typeof DEVICE_WIDTHS;
    /**
     * @summary Embeds a live preview iframe and drives the hp-preview postMessage
     * protocol: answers the frame's ready handshake with a config payload fetched
     * from data-uri, auto-saves watched forms on change, refreshes the preview
     * after each save (its own, or a shell-driven save of a `refresh-on` form),
     * accepts a theme payload via setTheme() that is retained and replayed
     * after every ready handshake, and grows the frame to a content height the
     * embed reports so the panel scrolls an overflowing page.
     *
     * @documentation https://zinc.style/components/preview-frame
     * @status experimental
     * @since 1.0
     *
     * @event zn-error - Emitted when the preview reports a render error or a save fails.
     *
     * @csspart base - The component's base wrapper.
     * @csspart stage - The device-width wrapper around the iframe.
     * @csspart iframe - The preview iframe.
     * @csspart error - The error overlay.
     *
     * @cssproperty --zn-preview-frame-dot-spacing - Spacing of the backdrop dot grid (`backdrop="dots"`). Defaults to 20px.
     * @cssproperty --zn-preview-frame-dot-opacity - Opacity of the backdrop dots (`backdrop="dots"`). Defaults to 0.08.
     */
    export default class ZnPreviewFrame extends ZincElement {
        static styles: CSSResultGroup;
        /** URL of the preview shell page (tokened embed URL). */
        src: string;
        /** Expected origin of the iframe; all postMessage traffic is checked against it. */
        frameOrigin: string;
        /** Endpoint returning the hp-preview:config payload JSON. The console proxy rewrites this attribute to an app-prefixed path for proper fetch resolution. */
        dataUri: string;
        /**
         * Selector (resolved against the component's root node) for the forms to watch.
         * Defaults to only forms explicitly opted in via a `data-auto-save` attribute —
         * unmarked forms keep normal submit behavior and are never intercepted,
         * auto-saved, or used to trigger a preview refresh. Override to widen the scope.
         */
        watch: string;
        /**
         * Selector for forms whose saves are left to the shell but should still
         * refresh the preview. These are never intercepted: the shell submits them
         * (so its own response handling — alerts, refreshes — runs as normal) and the
         * preview re-fetches its config once the shell reports the save complete.
         * Matched by delegation on the shell's bubbled `complete` event rather than
         * by attaching to the forms themselves, so a save anywhere on the page
         * refreshes the preview — including forms in a different DOM root, e.g. a
         * page-level form saved while the preview sits inside a tab panel's shadow
         * root (a page's Template select lives on one tab, its preview on another).
         * Set empty to disable.
         */
        refreshOn: string;
        /** Debounce in ms between a form change and its auto-save. */
        debounce: number;
        /**
         * Zooms the previewed page out (0–1]. The frame always fills the panel;
         * zoom shrinks the content browser-style, so 0.4 shows the page at 40%
         * size with correspondingly more of it visible. 1 = natural size.
         * Ignored when `fill` is set.
         */
        zoom: number;
        /**
         * The visible height (in CSS pixels) of the preview panel. Fixed rather
         * than measured, because a measured height would feed back into the
         * scaled iframe's layout box and grow unbounded. With `fill` set, this
         * becomes a `min-height` floor instead of the height.
         */
        minHeight: number;
        /**
         * Fills the panel's own column height instead of using a fixed
         * `min-height` pixel height — for hosts (like zn-theme-editor) whose
         * layout already stretches the column to match a taller sibling.
         * `zoom` is ignored when set: its oversize maths depends on a known
         * pixel height, which `fill` deliberately doesn't have.
         */
        fill: boolean;
        /**
         * Constrains and centres the preview to a device width: `desktop` (100%),
         * `tablet` (768px) or `mobile` (390px). The iframe element itself is
         * narrowed, so the embedded page's own media queries fire.
         */
        device: PreviewFrameDevice;
        /** Backdrop behind the stage: `dots` (default) is the canvas dot grid; `panel` is a plain `rgb(var(--zn-panel))` fill. */
        backdrop: 'dots' | 'panel';
        /**
         * Lets pointer input through to the embedded page. The preview is inert by
         * default: clicks never reach the frame, so the previewed page can't be
         * navigated or submitted from inside the preview. Cross-origin content can't
         * be reached from here to cancel its own handlers, so this blocks pointer
         * input entirely — hover goes with it. Scrolling doesn't: an overflowing
         * page is scrolled by the panel rather than by the frame (see _contentHeight).
         *
         * Set, the frame becomes a real viewport instead: it stays the panel's own
         * height and the embed scrolls itself, so there is one scrollbar rather than
         * a panel scrolling an oversized frame, and the embed's viewport-relative
         * layout (`100vh`, `position: fixed`, sticky headers) sizes to what's on
         * screen. _contentHeight is ignored while this is set.
         */
        interactive: boolean;
        frame: HTMLIFrameElement;
        private error;
        /**
         * Height of the embedded page's content, when it's known: reported by the
         * embed (`height` on hp-preview:rendered, or an hp-preview:height message) or
         * measured directly for a same-origin embed. The frame is laid out at this
         * height rather than the panel's, so the page never scrolls inside the frame
         * — the panel scrolls instead, which is what makes an overflowing preview
         * reachable while pointer input to the frame is blocked. 0 = unknown, and the
         * frame falls back to filling the panel. Kept up to date either way, but only
         * laid out when the frame is inert: an `interactive` frame scrolls itself.
         */
        private _contentHeight;
        private _generation;
        private _theme;
        private _contentObserver;
        private readonly _watchedForms;
        private readonly _debounceTimers;
        private _shellSaveRoots;
        private _lastShellSave;
        private readonly _formObserver;
        connectedCallback(): void;
        protected willUpdate(changed: PropertyValues<this>): void;
        disconnectedCallback(): void;
        private readonly _onMessage;
        private _applyContentHeight;
        private _resetContentHeight;
        private readonly _onFrameLoad;
        /** Re-fetches the payload and pushes a fresh config to the preview. */
        refresh(): Promise<void>;
        /**
         * Pushes a theme payload into the preview. The payload is retained and
         * re-posted after every ready handshake, so a frame reload doesn't drop an
         * in-progress theme.
         */
        setTheme(theme: Record<string, unknown>): void;
        private _postTheme;
        private _sendConfig;
        private _attachForms;
        private readonly _onShellSave;
        private _detachForm;
        private readonly _onChange;
        private readonly _onSubmit;
        private _save;
        private _fail;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/preview-frame/index" {
    import ZnPreviewFrame from "components/preview-frame/preview-frame.component";
    export * from "components/preview-frame/preview-frame.component";
    export default ZnPreviewFrame;
    global {
        interface HTMLElementTagNameMap {
            'zn-preview-frame': ZnPreviewFrame;
        }
    }
}
declare module "events/zn-error" {
    export type ZnErrorEvent = CustomEvent<{
        status?: number;
        message?: string;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-error': ZnErrorEvent;
        }
    }
}
declare module "components/theme-editor/theme-editor.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    import ZnButtonGroup from "components/button-group/index";
    import ZnCollapsible from "components/collapsible/index";
    import ZnIcon from "components/icon/index";
    import ZnNavbar from "components/navbar/index";
    import ZnOption from "components/option/index";
    import ZnPreviewFrame from "components/preview-frame/index";
    import ZnSelect from "components/select/index";
    import ZnTabs from "components/tabs/index";
    export type ThemeEditorMode = 'light' | 'dark';
    export type ThemeEditorDevice = 'desktop' | 'tablet' | 'mobile';
    export interface ThemeEditorGroup {
        /** The slot name controls are assigned to with `slot="<name>"`. */
        name: string;
        caption: string;
        description?: string;
        /** Renders expanded initially. */
        open?: boolean;
    }
    export interface ThemeEditorSection extends ThemeEditorGroup {
        /**
         * Nests a collapsible per group inside this section's tab instead of the
         * section's own controls directly. A non-empty `groups` on ANY section
         * switches every section to `zn-tabs`, regardless of `section-layout`.
         */
        groups?: ThemeEditorGroup[];
    }
    export interface ThemeEditorSource {
        label: string;
        src: string;
    }
    /**
     * @summary A theme editor: slotted form controls drive a live preview frame,
     * with a toolbar for the preview's light/dark mode and device width.
     * @documentation https://zinc.style/components/theme-editor
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-collapsible
     * @dependency zn-preview-frame
     * @dependency zn-icon
     * @dependency zn-button
     * @dependency zn-button-group
     * @dependency zn-tabs
     * @dependency zn-navbar
     * @dependency zn-select
     *
     * @event zn-theme-change - Emitted when the values, mode or device change.
     * @event zn-theme-submit - Emitted on submit (button click), carrying the
     * current values. With `action` set, only fires after a successful save.
     * @event zn-error - Emitted when a save fails. Also seen for preview render
     * failures: the frame's zn-error is composed and not stopped, so it bubbles
     * out through the editor too.
     *
     * @slot - Ungrouped theme controls, rendered above any sections. Controls
     * assigned `slot="<name>"` matching a `sections` entry (or, when nested, a
     * `groups` entry) render inside that section/group instead. Harvesting and
     * change detection walk every slot's full assigned subtree, not just direct
     * children.
     *
     * With `sections` left unset, the structure is instead derived from the
     * controls' own attributes: `group="<label>"` becomes a tab and
     * `category="<label>"` a collapsible within it, and the control is slotted
     * into that collapsible automatically. Either attribute works alone - a
     * control with only `group` sits directly in its tab, and one with only
     * `category` becomes its own top-level section. Setting `sections`
     * explicitly disables the derivation entirely.
     * @slot toolbar - Actions in the toolbar, right-aligned beside the device
     * controls. Where a save button belongs.
     * @slot footer - Actions pinned beneath the controls. The built-in submit button
     * lives in the toolbar, not here.
     *
     * @csspart base - The component's base wrapper.
     * @csspart controls - The left-hand controls column, full height.
     * @csspart controls-header - The controls column's header row: `controls-caption` on the left, the light/dark mode toggle on the right.
     * @csspart toolbar - The preview column's header row: `preview-caption` on the left, the device switcher (and sources/submit) on the right. Spans the preview column only.
     * @csspart section - A rendered section's or group's collapsible (`section-layout="collapsible"`, or any nested group).
     * @csspart footer - The footer wrapper beneath the controls.
     * @csspart preview - The preview column.
     * @csspart error - The inline error strip.
     * @csspart preview__base - The frame's base wrapper (forwarded from zn-preview-frame).
     * @csspart preview__stage - The frame's device-width wrapper (forwarded from zn-preview-frame).
     * @csspart preview__iframe - The frame's iframe (forwarded from zn-preview-frame).
     * @csspart preview__error - The frame's own error overlay (forwarded from zn-preview-frame).
     *
     * @cssproperty --zn-theme-editor-controls-width - Width of the controls column.
     */
    export default class ZnThemeEditor extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-collapsible': typeof ZnCollapsible;
            'zn-preview-frame': typeof ZnPreviewFrame;
            'zn-icon': typeof ZnIcon;
            'zn-button': typeof ZnButton;
            'zn-button-group': typeof ZnButtonGroup;
            'zn-tabs': typeof ZnTabs;
            'zn-navbar': typeof ZnNavbar;
            'zn-select': typeof ZnSelect;
            'zn-option': typeof ZnOption;
        };
        /** URL of the preview shell page; forwarded to the frame. */
        src: string;
        /** Expected origin of the iframe; forwarded to the frame. */
        frameOrigin: string;
        /** Optional endpoint returning the base hp-preview:config payload. */
        dataUri: string;
        /** Which mode the preview renders in. Travels in the theme payload. */
        mode: ThemeEditorMode;
        /** Preview viewport width. Resizes the frame only; not part of the payload. */
        device: ThemeEditorDevice;
        /** Minimum height of the preview row, in pixels; forwarded to the frame as its own floor. */
        minHeight: number;
        /** Debounce in ms between a control change and the push to the preview. */
        debounce: number;
        /** Optional endpoint the values are POSTed to. Empty = no persistence. */
        action: string;
        /** Debounce in ms between a control change and the save POST. */
        saveDebounce: number;
        /**
         * Groups controls into named sections. Empty/unset falls back to deriving the
         * structure from the controls' own `group`/`category` attributes, and renders
         * one ungrouped column when they carry neither. A section with a non-empty
         * `groups` nests a collapsible per group inside a `zn-tabs` tab for that
         * section - see `groups` on `ThemeEditorSection`.
         */
        sections: ThemeEditorSection[];
        /**
         * Presentation for flat, group-less `sections`: stacked `zn-collapsible`s
         * (default) or a `zn-tabs` strip. Ignored once any section has `groups` -
         * nested sections always render as tabs.
         */
        sectionLayout: 'collapsible' | 'tabs';
        /** Dropdown of preview sources, `{label, src}`, rendered in the toolbar. Empty/unset renders no dropdown; the first entry wins over an explicit `src` when non-empty. */
        sources: ThemeEditorSource[];
        /** Collapses the controls column. */
        controlsCollapsed: boolean;
        /** Presents the editor as its own bordered, rounded panel with a plain preview backdrop, rather than embedded in a dotted canvas. */
        standalone: boolean;
        /** Caption in the controls column's header row. Empty (default) renders no text; the row itself always renders. */
        controlsCaption: string;
        /** Caption at the left of the toolbar, opposite the device and mode controls. Empty (default) renders no text. */
        previewCaption: string;
        /** Label for the built-in submit button. Empty (default) renders no button. */
        submitLabel: string;
        /** Disables the debounced auto-save; saving then happens only via submit. Preview pushes are unaffected. */
        manual: boolean;
        frame: ZnPreviewFrame;
        private controlsSlot;
        private sectionSlots;
        protected error: string;
        private _submitting;
        private _sourceIndex;
        private readonly hasSlotController;
        private _pushTimer?;
        private _saveTimer?;
        private _saving;
        private _saveQueued;
        private _saveWaiters;
        private readonly _narrowQuery;
        private _wasNarrow;
        private _mounted;
        private _lastControls;
        private readonly _controlsObserverConfig;
        private readonly _controlsObserver;
        private _modeValues;
        private _suppressDepth;
        private _openedInitialCollapsible;
        /** The current per-mode value sets. Returns copies. */
        get values(): {
            light: Record<string, unknown>;
            dark: Record<string, unknown>;
        };
        /** The active mode's values - what gets pushed to the preview frame. */
        get activeValues(): Record<string, unknown>;
        /** The default slot plus every rendered section slot. */
        private _controlSlots;
        /** Walks every control slot (default and sections) for every enabled, named control. */
        private _harvestNamed;
        /** Whether a direct child is assigned to the named slot — an empty section renders no chrome. */
        private _hasAssignedControls;
        private _isBooleanControl;
        private _readControlValue;
        /** Seeds light/dark entries for any control name not already present. */
        private _seed;
        /** Writes a mode's value set back into the controls so they display it. */
        private _writeBack;
        /** Harvests the controls' current displayed values into a mode's set. */
        private _harvestInto;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private readonly _onNarrowChange;
        protected firstUpdated(): void;
        /** Pushes the active mode's values into the preview and announces it. */
        private _push;
        private _queueSave;
        private _save;
        /** Resolves once a save actually carrying the current values has settled. */
        private _awaitSave;
        /**
         * Pushes only if the deep set of named controls (the same set harvesting
         * walks, so it includes controls nested inside sections) has changed since
         * the last push. Comparison is by element identity only, never by value.
         */
        private _pushIfControlsChanged;
        /** Harvests and queues a save for a pending debounced edit, then cancels its timer. */
        private _flushPendingEdit;
        private readonly _onSubmit;
        private _announce;
        private _fail;
        private readonly _onControlChange;
        private readonly _onSlotChange;
        private readonly _setDevice;
        private readonly _toggleMode;
        private readonly _onFrameError;
        private _sourcesSafe;
        private _frameSrc;
        private readonly _onSourceChange;
        private _sectionsSafe;
        private _groupsFor;
        /** Whether any direct child carries the `group`/`category` structure attributes. */
        private _hasStructureAttributes;
        /** Attribute-derived structure applies only when `sections` is left unset. */
        private _usesDerivedSections;
        /**
         * Builds the tab/collapsible tree from the controls' own `group` (tab) and
         * `category` (collapsible) attributes, alongside the slot name each control
         * needs assigning to. Only direct children are considered, since `slot` only
         * works one level deep. Slot names are slugged from the labels and made
         * unique across the whole tree, so two tabs can each hold a "Colors"
         * category without their slots colliding.
         */
        private _derive;
        /** Explicit `sections` when set, otherwise the attribute-derived tree. */
        private _effectiveSections;
        private _assignDerivedSlots;
        protected willUpdate(changed: PropertyValues): void;
        /** Whether any section has a populated `groups` - the switch to nested tabs+collapsibles. */
        private _hasNestedGroups;
        private _visibleGroups;
        /** Configured sections that have an assigned control, or (nested) a populated group - shared by every presentation. */
        private _visibleSections;
        private _renderSections;
        private _renderGroups;
        /** Every collapsible inside a tab's panel, in document order. */
        private _tabCollapsibles;
        /** Expands the first collapsible, unless one is already open. */
        private _expandFirst;
        private _openFirstCollapsible;
        protected updated(changed: PropertyValues): void;
        private _renderTabs;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/theme-editor/index" {
    import ZnThemeEditor from "components/theme-editor/theme-editor.component";
    export * from "components/theme-editor/theme-editor.component";
    export default ZnThemeEditor;
    global {
        interface HTMLElementTagNameMap {
            'zn-theme-editor': ZnThemeEditor;
        }
    }
}
declare module "components/schedule-builder/schedule" {
    /** Pure schedule model shared by the schedule builder and timeline. */
    /** The seven weekday keys used throughout the schedule. */
    export type ScheduleDay = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
    /** A single opening period within a day. Times are `HH:MM` in the schedule's own timezone. */
    export interface ScheduleRange {
        start: string;
        end: string;
    }
    /**
     * A dated deviation from the weekly pattern. Exceptions are never edited by the builder, they only
     * annotate it — the surrounding application owns them.
     */
    export interface ScheduleException {
        id?: string;
        /** Human readable name, e.g. `Christmas Eve — early close`. */
        label?: string;
        /** A single calendar date (`YYYY-MM-DD`). */
        date?: string;
        /** Inclusive start of a multi-day exception (`YYYY-MM-DD`). */
        from?: string;
        /** Inclusive end of a multi-day exception (`YYYY-MM-DD`). */
        to?: string;
        /** Weekdays the exception applies to. Defaults to every weekday inside the date window. */
        days?: ScheduleDay[];
        /** When true the affected days close outright and `ranges` is ignored. */
        closed?: boolean;
        /** Replacement opening hours for the affected days. */
        ranges?: ScheduleRange[];
    }
    export type ScheduleDayMap = Record<ScheduleDay, ScheduleRange[]>;
    /** The shape serialised into the form value. */
    export interface ScheduleValue {
        timezone?: string;
        days: ScheduleDayMap;
        exceptions: ScheduleException[];
    }
    export const DAY_KEYS: ScheduleDay[];
    export const DAY_LABELS: Record<ScheduleDay, {
        short: string;
        long: string;
    }>;
    export const MINUTES_IN_DAY: number;
    export function emptyDays(): ScheduleDayMap;
    /** Parses `HH:MM`, `H:MM` or `HH:MM:SS` into minutes past midnight. `24:00` is accepted as end of day. */
    export function parseTime(value: unknown): number | null;
    export function formatHours(minutes: number): string;
    /** A length of time as hours and minutes, such as `7h 30m` or `4h`. */
    export function formatDuration(minutes: number): string;
    export function formatMinutes(minutes: number): string;
    /** Minutes past midnight as a clock time: `09:30` in 24 hour, `9:30am` (or `9am` on the hour) in 12. End of day reads as `23:59`. */
    export function formatClock(minutes: number, format: '12' | '24'): string;
    /** Sorts, drops zero-length/invalid periods and merges overlapping or touching ones. */
    export function normaliseRanges(ranges: ScheduleRange[]): ScheduleRange[];
    /** Accepts `{start, end}` objects as well as the `"08:00-18:00"` shorthand. */
    export function coerceRanges(input: unknown): ScheduleRange[];
    export function unionSpan(ranges: ScheduleRange[], start: number, end: number): ScheduleRange[];
    export function subtractSpan(ranges: ScheduleRange[], start: number, end: number): ScheduleRange[];
    export function totalMinutes(ranges: ScheduleRange[]): number;
    export function parseDate(value: string | undefined): Date | null;
    export function exceptionStart(exception: ScheduleException): Date | null;
    export function exceptionEnd(exception: ScheduleException): Date | null;
    /**
     * The weekdays an exception changes. The builder edits a repeating weekly pattern, so only
     * exceptions that describe a change to that pattern are drawn against it: ones that name their
     * `days`, and ones whose date window is at least a full week. A one-off date is a single occurrence,
     * not a pattern, so it rides along in the value but is never painted onto the week.
     */
    export function exceptionWeekdays(exception: ScheduleException): ScheduleDay[];
    /**
     * The hours an exception leaves open. `null` means the exception carries no hours of its own and is
     * purely informational, so the weekly pattern stands.
     */
    export function exceptionRanges(exception: ScheduleException): ScheduleRange[] | null;
    /**
     * A half-open `[start, end)` span of week minutes, where 0 is Monday 00:00 and 10080 is the end of
     * Sunday. Timezone conversion is a rotation of the whole week, so spans — not per-day ranges — are
     * the representation everything is converted in.
     */
    export type WeekSpan = [number, number];
    export const WEEK_MINUTES: number;
    export function normaliseSpans(spans: WeekSpan[]): WeekSpan[];
    export function daysToSpans(days: ScheduleDayMap): WeekSpan[];
    export function spansToDays(spans: WeekSpan[]): ScheduleDayMap;
    /** Rotates spans around the week, splitting any that wrap past Sunday midnight. */
    export function shiftSpans(spans: WeekSpan[], delta: number): WeekSpan[];
    export function shiftDays(days: ScheduleDayMap, delta: number): ScheduleDayMap;
    export function subtractSpans(spans: WeekSpan[], remove: WeekSpan[]): WeekSpan[];
    export function spansCover(spans: WeekSpan[], minute: number): boolean;
    /**
     * The offset of a timezone from UTC in minutes at a given moment, positive east of Greenwich.
     * Returns 0 for an empty or unrecognised zone so a typo degrades to "no conversion".
     */
    export function timezoneOffset(timeZone: string, reference: Date): number;
    export function formatOffset(minutes: number): string;
    /** A zone offered by the picker, optionally under a friendlier name than its IANA one. */
    export interface TimezoneOption {
        zone: string;
        label?: string;
    }
    /** `Europe/London (UTC+01:00)`, or just `UTC` for the zone that needs no explaining. */
    export function formatZone(option: TimezoneOption, reference: Date): string;
    export function localTimezone(): string;
    /** Reads a JSON string, a full `ScheduleValue` or a bare day map; `null` when the JSON doesn't parse. */
    export function parseSchedule(input: unknown): ScheduleValue | null;
    /** The week spans the exceptions take away from the weekly pattern, in the schedule's own timezone. */
    export function exceptionReductions(exceptions: ScheduleException[]): WeekSpan[];
    /** The parts of `spans` that fall on one weekday, as minutes past that day's midnight. */
    export function daySpans(spans: WeekSpan[], day: ScheduleDay): WeekSpan[];
    /** The weekday and minute it is now in a timezone; the viewer's own when `timeZone` is empty. */
    export function nowInZone(timeZone: string, now?: Date): {
        day: ScheduleDay;
        minute: number;
    };
}
declare module "components/schedule-timeline/timeline" {
    import type { WeekSpan } from "components/schedule-builder/schedule";
    /** The minutes of the day a timeline draws, `[start, end)`. */
    export type TimelineWindow = [number, number];
    /** Hour marks for the axis: every 1, 2, 3, 4 or 6 hours, whichever keeps it to nine labels or fewer. */
    export function timelineTicks([start, end]: TimelineWindow): number[];
    export function renderTimelineAxis(window: TimelineWindow, format: (minute: number) => string): import("lit-html").TemplateResult<1>;
    /**
     * The inside of one day's track: grid lines, a bar per open span and a hatched overlay where an
     * exception takes hours away. Spans are minutes past that day's midnight.
     */
    export function renderTimelineTrack(window: TimelineWindow, open: WeekSpan[], reduced: WeekSpan[], options?: {
        selected?: number;
        now?: number | null;
        reducedLabel?: string;
        /** Labels each open bar with its start and end. */
        format?: (minute: number) => string;
    }): import("lit-html").TemplateResult<1>;
}
declare module "components/schedule-builder/schedule-builder.component" {
    import { type CSSResultGroup, type TemplateResult } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnDropdown from "components/dropdown/index";
    import ZnIcon from "components/icon/index";
    import ZnInput from "components/input/index";
    import ZnMenu from "components/menu/index";
    import ZnMenuItem from "components/menu-item/index";
    import ZnOption from "components/option/index";
    import ZnPopup from "components/popup/index";
    import ZnRadio from "components/radio/index";
    import ZnRadioGroup from "components/radio-group/index";
    import ZnSelect from "components/select/index";
    import type { ZincFormControl } from "internal/zinc-element";
    import type { ScheduleDay, ScheduleDayMap, ScheduleException, ScheduleRange, ScheduleValue } from "components/schedule-builder/schedule";
    export type { ScheduleDay, ScheduleDayMap, ScheduleException, ScheduleRange, ScheduleValue } from "components/schedule-builder/schedule";
    export type ScheduleView = 'calendar' | 'form' | 'timeline';
    /** The named sets accepted by `timezones`, alongside explicit IANA names. */
    export type ScheduleTimezoneSet = 'en' | 'offsets' | 'common' | 'all';
    /**
     * @summary Builds a weekly opening-hours schedule as a drag-to-paint calendar, a compact list of
     * time ranges or a timeline of a bar per day, and posts the result as JSON.
     * @documentation https://zinc.style/components/schedule-builder
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     * @dependency zn-input
     * @dependency zn-option
     * @dependency zn-select
     *
     * @event zn-change - Emitted when the schedule changes.
     *
     * @slot label - The schedule's label. Alternatively, use the `label` attribute.
     * @slot help-text - Text that describes how to use the schedule. Alternatively, use the `help-text` attribute.
     *
     * @csspart form-control - The form control that wraps the builder, label and help text.
     * @csspart base - The component's base wrapper.
     * @csspart toolbar - The row above the builder holding the hint, legend and view toggle.
     * @csspart calendar - The calendar view wrapper.
     * @csspart list - The form (list) view wrapper.
     * @csspart timeline - The timeline view wrapper.
     * @csspart summary - The summary panel beside the calendar.
     *
     * @cssproperty --slot-height - The height of a single time slot in the calendar. Defaults to `18px`.
     * @cssproperty --gutter-width - The width of the calendar's time gutter. Defaults to `64px`.
     * @cssproperty --open-color - The fill used for open hours.
     * @cssproperty --reduced-color - The fill used for hours an exception removes.
     */
    export default class ZnScheduleBuilder extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static formAssociated: boolean;
        static dependencies: {
            'zn-dropdown': typeof ZnDropdown;
            'zn-icon': typeof ZnIcon;
            'zn-input': typeof ZnInput;
            'zn-menu': typeof ZnMenu;
            'zn-menu-item': typeof ZnMenuItem;
            'zn-option': typeof ZnOption;
            'zn-popup': typeof ZnPopup;
            'zn-radio': typeof ZnRadio;
            'zn-radio-group': typeof ZnRadioGroup;
            'zn-select': typeof ZnSelect;
        };
        private readonly formControlController;
        private readonly hasSlotController;
        private readonly localize;
        private readonly internals;
        private canvas;
        private cursor;
        private _days;
        private _exceptions;
        private _dragPreview;
        private _editing;
        private _focusPopup;
        private readonly _selectedBarAnchor;
        private _dragMode;
        private _dragAnchor;
        private _dragPointerId;
        /** The name of the form control, submitted as a name/value pair with form data. */
        name: string;
        /** The schedule as a JSON string. This is what gets posted with the form. */
        value: string;
        /** The default value, used when resetting the containing form. */
        defaultValue: string;
        /** The schedule's label. If you need to display HTML, use the `label` slot instead. */
        label: string;
        /** The schedule's help text. If you need to display HTML, use the `help-text` slot instead. */
        helpText: string;
        /** Which view is showing. */
        view: ScheduleView;
        /** The word used for hours the schedule covers, in the legend and in labels. */
        openLabel: string;
        /** The word used for hours the schedule doesn't cover, in the legend and against empty days. */
        closedLabel: string;
        /** Hides the calendar/form view toggle. */
        noToggle: boolean;
        /** Hides the summary panel beside the calendar. */
        hideSummary: boolean;
        /** The first hour shown in the calendar. */
        startHour: number;
        /** The last hour shown in the calendar. */
        endHour: number;
        /** The granularity of the calendar grid and the time inputs, in minutes. */
        interval: number;
        /** The weekday the week starts on. */
        weekStart: ScheduleDay;
        /** Displays times as 12 or 24 hour. The serialised value is always 24 hour `HH:MM`. */
        timeFormat: '12' | '24';
        /**
         * The IANA timezone the hours are shown in. Accepts `auto` for the viewer's own timezone. Defaults
         * to `save-timezone`, so nothing is converted until you ask for it. Changing this only re-labels
         * the same underlying hours; the value never moves.
         */
        displayTimezone: string;
        /**
         * The IANA timezone the value is stored in. Defaults to `UTC` as soon as the schedule is
         * timezone-aware (a display timezone is set, or the picker is shown), and to no timezone at all
         * otherwise — in which case the times are stored exactly as they are shown.
         */
        saveTimezone: string;
        /** Shows the timezone picker, letting the user read the schedule in any timezone. */
        showTimezone: boolean;
        /**
         * The timezones offered by the picker, as IANA names or one of the named sets — `en` (the four US
         * zones, the UK and Australia, under those names), `offsets` (one zone per UTC offset, the
         * default), `common` (every offset plus the world's major centres) or `all` (the complete IANA
         * list). Names and sets can be mixed, e.g. `en Asia/Tokyo`.
         */
        timezones: string[];
        /**
         * The date (`YYYY-MM-DD`) used to resolve timezone offsets. A weekly pattern has no date of its
         * own, so one has to be picked to know whether daylight saving applies; today is used by default.
         */
        referenceDate: string;
        /** Disables the schedule. */
        disabled: boolean;
        /** Renders the schedule without any editing affordances. */
        readonly: boolean;
        /** Makes the schedule a required field, invalid until at least one period is open. */
        required: boolean;
        /** The id of the form to associate with, when the control sits outside of it. */
        form: string;
        constructor();
        /**
         * The schedule as a plain object, with `days` in the save timezone. Assigning to it replaces the
         * whole schedule.
         */
        get schedule(): ScheduleValue;
        set schedule(schedule: ScheduleValue | null | undefined);
        /** The exceptions annotating the schedule. Also readable from, and written into, the value. */
        get exceptions(): ScheduleException[];
        set exceptions(exceptions: ScheduleException[] | null | undefined);
        /** Gets the validity state object. */
        get validity(): ValidityState;
        /** Gets the validation message. */
        get validationMessage(): string;
        /** Whether the schedule carries a timezone at all. */
        private get _isZoned();
        /** The timezone the value is stored in. Empty means the times are stored exactly as shown. */
        private get _saveZone();
        /** The timezone the grid and list are drawn in. */
        private get _displayZone();
        /** The moment used to resolve daylight saving for both zones. */
        private get _reference();
        /** Minutes to add to a stored time to get the time shown. */
        private get _offsetDelta();
        private get _orderedDays();
        private get _interval();
        private get _startMinute();
        private get _endMinute();
        private get _slotCount();
        private get _slotsPerHour();
        private get _isEditable();
        private get _hasHours();
        connectedCallback(): void;
        firstUpdated(): void;
        handleValueChange(): void;
        handleValidationStateChange(): void;
        /** Checks validity but does not show a validation message. */
        checkValidity(): boolean;
        /** Gets the associated form, if one exists. */
        getForm(): HTMLFormElement | null;
        /** Checks for validity and shows the browser's validation message if the control is invalid. */
        reportValidity(): boolean;
        /** Sets a custom validation message. Pass an empty string to restore validity. */
        setCustomValidity(message: string): void;
        /** Replaces the hours for a single day, in the save timezone. */
        setDay(day: ScheduleDay, ranges: ScheduleRange[]): void;
        /** Reads the hours for a single day, in the save timezone. */
        getDay(day: ScheduleDay): ScheduleRange[];
        /** The hours as currently shown, in the display timezone. */
        get displayedDays(): ScheduleDayMap;
        /** Replaces the hours for a single day, given in the display timezone. */
        setDisplayDay(day: ScheduleDay, ranges: ScheduleRange[]): void;
        formResetCallback(): void;
        formStateRestoreCallback(restoredValue: string): void;
        private _customValidity;
        private _cloneDays;
        private _serialise;
        /** Accepts a JSON string, a full `ScheduleValue`, or a bare day map. */
        private _applySchedule;
        private _syncFormValue;
        private _commit;
        private _formatTime;
        private _formatRange;
        private _formatDate;
        private _summariseDay;
        /** The stored hours rotated into the display timezone. */
        private get _storedAsShown();
        /** The hours as drawn, which is the drag preview while a drag is in flight. */
        private get _shownDays();
        /** Stores hours that were edited in display coordinates, rotating them back to the save timezone. */
        private _commitShownDays;
        /** The exceptions that touch a given weekday and actually change its hours. */
        private _exceptionsForDay;
        /**
         * The week spans an exception takes away, in display coordinates. Computed as spans rather than
         * per-day ranges because a timezone rotation can move an exception's hours onto another weekday.
         */
        private get _shownReductionSpans();
        /** The week minute a calendar cell sits on, measured from Monday 00:00. */
        private _slotMinute;
        private _slotState;
        private _handleCanvasPointerLeave;
        private _moveCursor;
        private _pointerPosition;
        /** Paints the rectangle between the drag anchor and the cursor onto a copy of the shown schedule. */
        private _buildDragPreview;
        private _handleCanvasPointerDown;
        private _handleCanvasPointerMove;
        /** In the timeline a press on a bar may be a click that opens it, so it only paints once the pointer moves off. */
        private _dragPreviewAt;
        private _handleCanvasPointerUp;
        private _handleCanvasPointerCancel;
        private _handleViewChange;
        /** Picks a sensible slot for a newly added range: the first hour-wide gap in the day. */
        private _nextFreeRange;
        private _handleAddRange;
        private _openEditor;
        private _focusEditorInput;
        private _handlePopupReposition;
        /** Focuses a day's range chip, clamped to the chips there are; the day's "Add range" button when it has none. */
        private _focusRangeChip;
        private _handleRemoveRange;
        private _handleRangeEdit;
        private _commitRangeEdit;
        private _handleEditorKeyDown;
        private _handleEditorFocusOut;
        private _renderToolbar;
        /** The picker's options: the configured list plus whatever zones are already in play. */
        private get _timezoneOptions();
        private _handleTimezoneChange;
        private _renderTimezonePicker;
        private _renderCalendar;
        private _renderCalendarColumn;
        private _renderSummary;
        private _renderTimeline;
        private _renderTimelineTotal;
        private _handleCopyRange;
        /** The range editor, anchored under the selected bar. */
        private _renderTimelinePopup;
        private _renderList;
        private _renderListRow;
        private _renderRangeChip;
        private _renderRangeEditor;
        /** The exception annotation shown against a day in the form view. */
        private _dayNote;
        updated(): void;
        render(): TemplateResult<1>;
    }
}
declare module "components/schedule-builder/index" {
    import ZnScheduleBuilder from "components/schedule-builder/schedule-builder.component";
    export * from "components/schedule-builder/schedule-builder.component";
    export default ZnScheduleBuilder;
    global {
        interface HTMLElementTagNameMap {
            'zn-schedule-builder': ZnScheduleBuilder;
        }
    }
}
declare module "components/schedule-timeline/schedule-timeline.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import type { ScheduleDay, ScheduleValue } from "components/schedule-builder/schedule";
    /**
     * @summary Shows a weekly schedule read-only, as one horizontal bar of open hours per day.
     * @documentation https://zinc.style/components/schedule-timeline
     * @status experimental
     * @since 1.0
     *
     * @csspart base - The component's base wrapper.
     *
     * @cssproperty --open-color - The fill used for open hours.
     * @cssproperty --reduced-color - The fill used for hours an exception removes.
     */
    export default class ZnScheduleTimeline extends ZincElement {
        static styles: CSSResultGroup;
        /** The schedule as JSON, in the same shape `zn-schedule-builder` posts. */
        value: string;
        /** The first hour drawn. */
        startHour: number;
        /** The last hour drawn. */
        endHour: number;
        /** The weekday the week starts on. */
        weekStart: ScheduleDay;
        /** Shows a single day instead of the week: a weekday key, or `today` in the display timezone. */
        day: ScheduleDay | 'today' | '';
        /** Displays times as 12 or 24 hour. */
        timeFormat: '12' | '24';
        /**
         * The IANA timezone the hours are shown in, or `auto` for the viewer's own. Defaults to the
         * schedule's own timezone.
         */
        displayTimezone: string;
        /** The word shown against days with no hours. */
        closedLabel: string;
        /** Marks the current time on today's row. */
        showNow: boolean;
        /** Hides the ranges written out beside each bar. */
        hideSummary: boolean;
        private _schedule;
        private _clock;
        /** The schedule as a plain object. Assigning to it replaces the value. */
        get schedule(): ScheduleValue;
        set schedule(schedule: ScheduleValue);
        handleValueChange(): void;
        handleShowNowChange(): void;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private get _displayZone();
        private get _window();
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/schedule-timeline/index" {
    import ZnScheduleTimeline from "components/schedule-timeline/schedule-timeline.component";
    export * from "components/schedule-timeline/schedule-timeline.component";
    export default ZnScheduleTimeline;
    global {
        interface HTMLElementTagNameMap {
            'zn-schedule-timeline': ZnScheduleTimeline;
        }
    }
}
declare module "components/calendar/calendar" {
    /** Pure calendar model shared by zn-calendar and its view modules. */
    import { type ScheduleDay } from "components/schedule-builder/schedule";
    export type CalendarView = 'month' | 'week' | 'day';
    export const CALENDAR_VIEWS: CalendarView[];
    export interface CalendarEvent {
        id: string;
        title: string;
        /** `YYYY-MM-DDTHH:MM` in the value's timezone, an ISO time with an offset, or `YYYY-MM-DD` when all-day. */
        start: string;
        /** Exclusive: an all-day event on the 3rd ends on the 4th. */
        end: string;
        allDay?: boolean;
        /** A zinc colour name such as `primary` or `violet`, or any CSS colour. */
        color?: string;
        /** Can't be moved or resized, though it can still be selected. */
        readonly?: boolean;
    }
    export interface CalendarValue {
        timezone?: string;
        events: CalendarEvent[];
    }
    /** A date as whole days since 1970-01-01, so date maths is integer arithmetic that DST can't skew. */
    export type DayNumber = number;
    /** An event placed in the display timezone. `start`/`end` are wall-clock minutes since 1970-01-01. */
    export interface PlacedEvent {
        event: CalendarEvent;
        index: number;
        start: number;
        end: number;
        allDay: boolean;
    }
    /** The part of a timed event that falls on one day, in minutes past that day's midnight. */
    export interface DaySegment {
        placed: PlacedEvent;
        start: number;
        end: number;
    }
    export function toDay(value: string): DayNumber | null;
    export function formatDay(day: DayNumber): string;
    /** A day as a UTC-midnight `Date`, for `Intl` formatting with `timeZone: 'UTC'`. */
    export function dayDate(day: DayNumber): Date;
    export function weekdayOf(day: DayNumber): ScheduleDay;
    export function startOfWeek(day: DayNumber, weekStart: ScheduleDay): DayNumber;
    export function startOfMonth(day: DayNumber): DayNumber;
    export function addMonths(day: DayNumber, months: number): DayNumber;
    /** The six full weeks a month view shows, starting on `weekStart`. */
    export function monthGrid(day: DayNumber, weekStart: ScheduleDay): DayNumber[];
    /** The days a view covers. */
    export function viewDays(view: CalendarView, day: DayNumber, weekStart: ScheduleDay): DayNumber[];
    /** Minutes east of UTC; the viewer's own offset when `zone` is empty. */
    export function zoneOffset(zone: string, epoch: number): number;
    /** The wall-clock minute it is now in `zone`. */
    export function nowWall(zone: string, now?: number): number;
    /** Converts a wall-clock minute from one zone to another. */
    export function convertWall(wall: number, from: string, to: string): number;
    /** A `YYYY-MM-DDTHH:MM` wall time as minutes since 1970-01-01, or null. */
    export function parseWall(value: string): number | null;
    export function formatWall(wall: number): string;
    /** Places every readable event in the display zone. `source` is the zone naive times are written in. */
    export function placeEvents(events: CalendarEvent[], source: string, display: string): PlacedEvent[];
    /** Whether an event is drawn as a bar across its days: all-day ones, and timed ones a day or longer. */
    export function onBar(event: Pick<PlacedEvent, 'start' | 'end' | 'allDay'>): boolean;
    /** Events touching `day`: all-day ones whole, timed ones cut to that day. */
    export function eventsOnDay(placed: PlacedEvent[], day: DayNumber): {
        allDay: PlacedEvent[];
        timed: DaySegment[];
    };
    /** An event on a bar (see `onBar`) drawn across the days it covers in a run of days, such as a week. */
    export interface DayBar {
        placed: PlacedEvent;
        /** The first day's position in the run, and how many days the bar covers. */
        column: number;
        span: number;
        /** The row it keeps on every day it covers. */
        slot: number;
        /** Whether it carries on before or after the run. */
        before: boolean;
        after: boolean;
    }
    /**
     * Lays bar events out across consecutive `days`, each in the first row free on all of
     * its days, so a bar never breaks between days.
     */
    export function layoutDayBars(placed: PlacedEvent[], days: DayNumber[]): DayBar[];
    /**
     * Where a range not yet saved goes as a bar across `days`: over the days it touches, in the first row
     * that `taken` leaves free on all of them. Null when it misses the days.
     */
    export function freeBar(range: {
        start: number;
        end: number;
    }, days: DayNumber[], taken: Pick<DayBar, 'column' | 'span' | 'slot'>[]): {
        column: number;
        span: number;
        slot: number;
        before: boolean;
        after: boolean;
    } | null;
    interface LaneEntry<T> {
        item: T;
        lane: number;
        lanes: number;
        cluster: number;
    }
    export interface ColumnEntry<T> {
        item: T;
        /** Fractions of the column's width. */
        left: number;
        width: number;
    }
    /** The items of one overlapping cluster that didn't fit, from the earliest start among them. */
    export interface ColumnMore<T> {
        items: T[];
        start: number;
    }
    /**
     * Lays overlapping items out side by side in equal lanes, each widening into the lanes to its right
     * that are free for its whole time, so nothing is covered. Lanes past `maxLanes` fold into a `more`
     * entry per overlapping cluster, and the lanes kept share the whole width.
     */
    export function layoutColumns<T extends {
        start: number;
        end: number;
    }>(items: T[], maxLanes: number): {
        shown: ColumnEntry<T>[];
        more: ColumnMore<T>[];
    };
    /**
     * Packs overlapping items side by side: each gets the first free lane, and every item in an
     * overlapping cluster shares that cluster's lane count so their widths match.
     */
    export function layoutLanes<T extends {
        start: number;
        end: number;
    }>(items: T[]): LaneEntry<T>[];
    /** The events with one swapped for its drag preview. */
    export function withPreview(events: PlacedEvent[], preview: {
        start: number;
        end: number;
        index: number | null;
    } | null): PlacedEvent[];
    export function snap(minute: number, step: number): number;
    /** Accepts a JSON string, a `CalendarValue` or a bare array of events. Returns null when unreadable. */
    export function parseCalendar(input: unknown): CalendarValue | null;
}
declare module "components/calendar/modules/calendar-drag" {
    import { type PlacedEvent } from "components/calendar/calendar";
    import type { Point } from "internal/drag";
    /**
     * What a view module reports to zn-calendar. Times are wall-clock minutes in the display zone, and
     * `anchor` is where the calendar's event popup points.
     */
    export interface CalendarModuleEvents {
        'calendar-select': {
            index: number;
            anchor: DOMRect;
        };
        'calendar-delete': {
            index: number;
        };
        'calendar-open-day': {
            day: number;
        };
        /** `click` is set for a plain click rather than a drag. */
        'calendar-create': {
            start: number;
            end: number;
            allDay: boolean;
            anchor: DOMRect;
            click: boolean;
        };
        'calendar-update': {
            index: number;
            start: number;
            end: number;
            allDay: boolean;
        };
    }
    export function fire<K extends keyof CalendarModuleEvents>(target: HTMLElement, name: K, detail: CalendarModuleEvents[K]): void;
    /** Fires `calendar-select` anchored to the clicked event. */
    export function selectOnClick(target: HTMLElement, index: number): (event: Event) => void;
    /** A point on screen as a rect for the popup to point at. */
    export function pointRect({ x, y }: Point): DOMRect;
    /** Where a pointer or mouse event happened. */
    export function pointOf(event: MouseEvent): Point;
    /** Delete or Backspace on an editable event asks the calendar to remove it. */
    export function deleteKey(target: HTMLElement, editable: boolean, index: number, readonly?: boolean): (event: KeyboardEvent) => void;
    /** The event's colour: a zinc colour name such as `violet`, any CSS colour, or the calendar's default. */
    export function eventColor(color?: string): {
        '--event-color': string;
    };
    /** A timed bar's start and end with their weekdays, such as `Tue 10:00 → Thu 13:45`. */
    export function barTime(placed: Pick<PlacedEvent, 'start' | 'end'>, format: (minute: number) => string, lang: string): string;
    /** An event's own times of day, as `22:00 – 02:00` on every day an overnight event touches. */
    export function clockRange(start: number, end: number, format: (minute: number) => string): string;
    /** A day as people say it, such as `Thursday 17 December`. */
    export function dayLabel(day: number, lang: string): string;
    /** An event's accessible name: its title, days and times. */
    export function eventLabel(placed: Pick<PlacedEvent, 'start' | 'end' | 'allDay' | 'event'>, format: (minute: number) => string, lang: string): string;
    /**
     * Arrow keys move focus to the nearest event that way on screen. Events share one tab stop: the selected
     * one, else the last focused, else the first.
     */
    export class EventFocus {
        private _last;
        private readonly root;
        constructor(root: () => ShadowRoot | null);
        handleFocusIn: (event: FocusEvent) => void;
        handleKeyDown: (event: KeyboardEvent) => void;
        /** Gives one event the tab stop. Call after every render. */
        sync(selected: number | null): void;
        private _events;
    }
}
declare module "components/calendar/modules/calendar-month/calendar-month.component" {
    import { type CSSResultGroup } from 'lit';
    import { type DayNumber, type PlacedEvent } from "components/calendar/calendar";
    import ZincElement from "internal/zinc-element";
    /**
     * @summary The month view of `zn-calendar`: six weeks of days with each day's events as chips.
     * @documentation https://zinc.style/components/calendar
     * @status experimental
     * @since 2.0
     */
    export default class ZnCalendarMonth extends ZincElement {
        static styles: CSSResultGroup;
        /** The 42 days drawn, from `monthGrid`. */
        days: DayNumber[];
        /** A day in the month being shown; days outside it are dimmed. */
        anchor: DayNumber;
        today: DayNumber;
        events: PlacedEvent[];
        editable: boolean;
        format: (minute: number) => string;
        /** Chips shown per day before the rest fold into "+N more". */
        maxEvents: number;
        /** Whether a date can open its day view. Without one, every chip shows and dates aren't buttons. */
        openDay: boolean;
        /** The index of the event whose popup is open. */
        selected: number | null;
        /** The range of a new event being set up in the popup, drawn where it will go. */
        pending: {
            start: number;
            end: number;
            allDay: boolean;
        } | null;
        private body;
        private _preview;
        private readonly localize;
        private readonly _eventFocus;
        private _drag;
        /** Week bottoms from the body's top, measured when a drag starts. */
        private _weekBottoms;
        private readonly drag;
        /** Draws the preview for the pointer at this point. */
        private _track;
        disconnectedCallback(): void;
        updated(): void;
        private _dayAt;
        private _handlePointerDown;
        /** A click on an empty part of a day adds an all-day event on it. */
        private _handleClick;
        /** A chip for an event on one day, in its row of the week. */
        private _renderChip;
        /** An all-day event as one bar across its days of the week. */
        private _renderBar;
        /**
         * One week: all-day events as bars that keep their row across days, timed events in each day's free
         * rows, and what doesn't fit counted in a day's "+N more".
         */
        private _renderWeek;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/calendar/modules/calendar-month/index" {
    import ZnCalendarMonth from "components/calendar/modules/calendar-month/calendar-month.component";
    export * from "components/calendar/modules/calendar-month/calendar-month.component";
    export default ZnCalendarMonth;
    global {
        interface HTMLElementTagNameMap {
            'zn-calendar-month': ZnCalendarMonth;
        }
    }
}
declare module "components/calendar/modules/calendar-time-grid/calendar-time-grid.component" {
    import { type DayNumber, type PlacedEvent } from "components/calendar/calendar";
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnPopup from "components/popup/index";
    import type { TimelineWindow } from "components/schedule-timeline/timeline";
    /**
     * @summary The week and day views of `zn-calendar`: a column of hours per day, with timed events
     * placed by their start and end and all-day events in a row above.
     * @documentation https://zinc.style/components/calendar
     * @status experimental
     * @since 2.0
     */
    export default class ZnCalendarTimeGrid extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-popup': typeof ZnPopup;
        };
        days: DayNumber[];
        today: DayNumber;
        events: PlacedEvent[];
        editable: boolean;
        format: (minute: number) => string;
        /** The minutes of the day drawn, `[start, end)`. */
        window: TimelineWindow;
        /** Drags snap to this many minutes. */
        step: number;
        /** The wall-clock minute of now in the display zone, or null to hide the line. */
        now: number | null;
        /** Whether the day headings open their day view. */
        openDay: boolean;
        /** The index of the event whose popup is open. */
        selected: number | null;
        /** The range of a new event being set up in the popup, drawn where it will go. */
        pending: {
            start: number;
            end: number;
            allDay: boolean;
        } | null;
        private columns;
        private scroller;
        private _preview;
        /** Where an all-day bar being dragged would land. */
        private _barPreview;
        private readonly localize;
        private readonly _eventFocus;
        private _columnsWidth;
        /** The "+N" pill whose list of hidden events is open, keyed by its day and start. */
        private _more;
        private _revealMore;
        /** The start of the empty cell under the pointer, which a click would add an event at. */
        private _hover;
        private _drag;
        private readonly _resizeObserver;
        private readonly drag;
        private _barDrag;
        private readonly barDrag;
        private _trackBar;
        private _handleBarPointerDown;
        /** Draws the preview for the pointer at this point. */
        private _track;
        disconnectedCallback(): void;
        willUpdate(changed: Map<string, unknown>): void;
        updated(): void;
        private _syncScroll;
        firstUpdated(): void;
        /** The wall-clock minute under the pointer. */
        private _wallAt;
        private _handlePointerDown;
        /** A click on empty time adds an hour-long event there. */
        private _handleClick;
        /** The cell a click picks: at least half an hour, in whole snap steps, so it can be aimed at. */
        private get _slot();
        /** The free part of the cell under the point, trimmed by events that end or start inside it. */
        private _cellAt;
        private _handleHover;
        private _position;
        /** The event being dragged, drawn full width at its preview times over the untouched layout. */
        private _renderDragGhost;
        /** Where a new event will go, with its times. */
        private _renderPreview;
        /** A day's timed events in lanes, laid out from the stored times so others hold still while one is dragged. */
        private _layout;
        private _renderColumn;
        render(): import("lit-html").TemplateResult<1>;
        private _renderMorePill;
        /** The hidden events of the open pill, listed beside it. */
        private _renderMoreList;
        private _toggleMore;
        /** Closes the list, handing focus back to its pill when asked. */
        private _closeMore;
        private _handleMoreOutside;
        private _handleMoreKeyDown;
        private _handleMoreReposition;
        /** Pressing a hidden event and dragging moves it, its start following the pointer. */
        private _handleHiddenPointerDown;
        private _selectHidden;
        private _openMoreDay;
    }
}
declare module "components/calendar/modules/calendar-time-grid/index" {
    import ZnCalendarTimeGrid from "components/calendar/modules/calendar-time-grid/calendar-time-grid.component";
    export * from "components/calendar/modules/calendar-time-grid/calendar-time-grid.component";
    export default ZnCalendarTimeGrid;
    global {
        interface HTMLElementTagNameMap {
            'zn-calendar-time-grid': ZnCalendarTimeGrid;
        }
    }
}
declare module "components/calendar/calendar.component" {
    import { type CalendarEvent, type CalendarView } from "components/calendar/calendar";
    import { type CSSResultGroup } from 'lit';
    import { type ScheduleDay } from "components/schedule-builder/schedule";
    import ZincElement from "internal/zinc-element";
    import ZnButton from "components/button/index";
    import ZnCalendarMonth from "components/calendar/modules/calendar-month/index";
    import ZnCalendarTimeGrid from "components/calendar/modules/calendar-time-grid/index";
    import ZnCheckbox from "components/checkbox/index";
    import ZnConfirm from "components/confirm/index";
    import ZnDatepicker from "components/datepicker/index";
    import ZnIcon from "components/icon/index";
    import ZnInput from "components/input/index";
    import ZnPopup from "components/popup/index";
    import ZnRadio from "components/radio/index";
    import ZnRadioGroup from "components/radio-group/index";
    import type { ZincFormControl } from "internal/zinc-element";
    /**
     * @summary An event calendar with month, week and day views. Clicking a time or an event opens a popup
     * to add, edit or delete it, and events can be moved and resized by dragging. It posts its events as
     * JSON with a form.
     * @documentation https://zinc.style/components/calendar
     * @status experimental
     * @since 2.0
     *
     * @dependency zn-button
     * @dependency zn-calendar-month
     * @dependency zn-calendar-time-grid
     * @dependency zn-checkbox
     * @dependency zn-datepicker
     * @dependency zn-icon
     * @dependency zn-input
     * @dependency zn-popup
     * @dependency zn-radio
     * @dependency zn-radio-group
     *
     * @slot event-field - Form controls, such as `zn-input` or `zn-select`, added to the event popup. Each
     * edits the event property its `property` attribute names.
     *
     * @event zn-change - Emitted after an event is added, edited, moved, resized or deleted.
     * @event {{ event: CalendarEvent }} zn-calendar-select - Emitted when an event is clicked, before its
     * popup opens. Call `preventDefault()` to open your own editor instead.
     * @event {{ start: string, end: string, allDay: boolean }} zn-calendar-create - Emitted when empty time
     * is clicked or dragged across, before the new event popup opens. Call `preventDefault()` to add the
     * event your own way instead.
     * @event {{ event: CalendarEvent }} zn-calendar-delete - Emitted before an event is removed: once the
     * confirmation from its popup's Delete button, or from Delete or Backspace on a focused event, is accepted,
     * or straight away by `removeEvent()`. Call `preventDefault()` to keep it.
     * @event {{ view: string, date: string, rangeStart: string, rangeEnd: string }} zn-calendar-navigate -
     * Emitted when the view or the date shown changes. `rangeEnd` is exclusive.
     *
     * @csspart base - The component's base wrapper.
     * @csspart header - The navigation bar.
     * @csspart popup - The event popup.
     *
     * @cssproperty --calendar-event-color - The colour of events that don't set their own `color`.
     * @cssproperty --calendar-max-height - The height the week and day views scroll within.
     * @cssproperty --calendar-hour-height - The height of an hour in the week and day views.
     * @cssproperty --calendar-month-row-height - The minimum height of a week in the month view.
     * @cssproperty --calendar-day-min-width - The narrowest a day gets in the week and day views before they scroll
     * sideways. Defaults to 88px.
     */
    export default class ZnCalendar extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        static formAssociated: boolean;
        static dependencies: {
            'zn-button': typeof ZnButton;
            'zn-calendar-month': typeof ZnCalendarMonth;
            'zn-calendar-time-grid': typeof ZnCalendarTimeGrid;
            'zn-checkbox': typeof ZnCheckbox;
            'zn-confirm': typeof ZnConfirm;
            'zn-datepicker': typeof ZnDatepicker;
            'zn-icon': typeof ZnIcon;
            'zn-input': typeof ZnInput;
            'zn-popup': typeof ZnPopup;
            'zn-radio': typeof ZnRadio;
            'zn-radio-group': typeof ZnRadioGroup;
        };
        private readonly formControlController;
        private readonly localize;
        private readonly internals;
        /** The name of the form control, submitted as a name/value pair with form data. */
        name: string;
        /** The events as JSON: `{"timezone": "...", "events": [...]}` or a bare array of events. */
        value: string;
        /** The default value, used when resetting the containing form. */
        defaultValue: string;
        /** The view shown. Falls back to the first of `views` when that list leaves it out. */
        view: CalendarView;
        /**
         * The views offered, in the order the switch shows them, such as `month` alone or `week day`. The
         * switch hides when there is only one, and dates open their day only when `day` is offered.
         */
        views: CalendarView[];
        /** The date (`YYYY-MM-DD`) the view is opened on. Defaults to today. */
        date: string;
        /** The weekday the week starts on. */
        weekStart: ScheduleDay;
        /** Displays times as 12 or 24 hour. */
        timeFormat: '12' | '24';
        /** The first hour drawn in the week and day views. */
        startHour: number;
        /** The last hour drawn in the week and day views. */
        endHour: number;
        /** Drags snap to this many minutes. */
        snapMinutes: number;
        /**
         * The IANA timezone events are shown in, or `auto` for the viewer's own. Defaults to the value's
         * `timezone`, and to the viewer's own when the value has none.
         */
        displayTimezone: string;
        /** Marks the current time in the week and day views. */
        showNow: boolean;
        /** Hides the month/week/day switch. */
        noToggle: boolean;
        /** Shows events without letting them be added, edited, moved or resized. Clicking one shows its details. */
        readonly: boolean;
        disabled: boolean;
        /** Invalid until there is at least one event. */
        required: boolean;
        /** The id of the form to associate with, when the control sits outside of it. */
        form: string;
        private _draft;
        private _deleting;
        private _value;
        private _clock;
        private _popupRect;
        private readonly _popupAnchor;
        private _dismissing;
        private _revealPopup;
        constructor();
        /** The events as plain objects. Assigning replaces them and keeps the value's timezone. */
        get events(): CalendarEvent[];
        set events(events: CalendarEvent[]);
        /** The dates the current view covers, as `YYYY-MM-DD` with an exclusive end. */
        get visibleRange(): {
            start: string;
            end: string;
        };
        /** Removes the event with this id. Returns false when there is none, or a `zn-calendar-delete` listener kept it. */
        removeEvent(id: string): boolean;
        get validity(): ValidityState;
        get validationMessage(): string;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(message: string): void;
        formResetCallback(): void;
        formStateRestoreCallback(restoredValue: string): void;
        private _customValidity;
        handleValueChange(): void;
        handleValidationStateChange(): void;
        handleShowNowChange(): void;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private _syncFormValue;
        private get _sourceZone();
        private get _displayZone();
        private get _today();
        private get _anchor();
        private get _window();
        private get _editable();
        private get _views();
        private get _view();
        private _navigate;
        private _step;
        private _handleViewChange;
        /** A wall-clock minute in the display zone, written as the value stores it. */
        private _write;
        private _commit;
        private _handleSelect;
        private _handleCreate;
        /** Sets up an event from now on: at the next snap step today, or 09:00 on a later day in view. */
        private _handleNewEvent;
        private _create;
        /** Wall-clock minutes as the popup's field values. */
        private _draftTimes;
        /** The draft's times as wall-clock minutes, or null when they don't make a forward range. */
        private _draftRange;
        /** Controls in the `event-field` slot. `property` keys them, as a `name` would post them with the calendar's form. */
        private get _fieldControls();
        private _fillFields;
        /** Custom field values as people read them, for the read-only popup. */
        private _describeFields;
        private _openPopup;
        private get _viewModule();
        /**
         * The new event's placeholder or the selected event, so the popup sits beside it rather than over it. One
         * spread over several days is anchored by its last day, trimmed to the hours in view.
         */
        private _anchorRect;
        private _handlePopupReposition;
        /** Closes the popup, handing keyboard focus to the event at `returnTo`, or the title for `null`. */
        private _closePopup;
        /** Focuses the event at `index`, or the title when it isn't drawn, so focus never drops to the page. */
        private _focusEvent;
        private _handleFocusOut;
        private _handleDocumentPointerDown;
        private _updateDraft;
        private _toggleAllDay;
        /** The popup's fields as event properties, or null while its times don't make a range. */
        private _draftFields;
        private _saveDraft;
        private _deleteDraft;
        private _askRemove;
        private _confirmRemove;
        private _handlePopupKeyDown;
        private _handlePopupEnter;
        private _handleUpdate;
        private _remove;
        private _handleDelete;
        private _handleOpenDay;
        private _title;
        private _renderView;
        private _renderPopup;
        /** A date picker for one end of the draft, with a time unless the event is all day. */
        private _renderWhen;
        /** Writes the picker's `dd/MM/yyyy`, and its time when there is one, into one end of the draft. */
        private _setWhen;
        /** The draft's dates and times written out, for the read-only popup. */
        private _describeDraft;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/calendar/index" {
    import ZnCalendar from "components/calendar/calendar.component";
    export * from "components/calendar/calendar.component";
    export default ZnCalendar;
    global {
        interface HTMLElementTagNameMap {
            'zn-calendar': ZnCalendar;
        }
    }
}
declare module "components/thumbnail/thumbnail.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnIcon from "components/icon/index";
    /**
     * @summary A captioned image tile — a fixed aspect-ratio preview with a title beneath it, optional
     * corner badges and actions, and an optional full-screen preview that grows out of the thumbnail.
     * @documentation https://zinc.style/components/thumbnail
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     *
     * @event zn-select - Emitted when an enabled thumbnail is activated by click or keyboard. Cancelable —
     *  call `preventDefault()` to stop the preview from opening and to stop a parent
     *  `zn-thumbnail-group` from changing its selection.
     * @event zn-show - Emitted when the preview overlay starts opening.
     * @event zn-close - Emitted once the preview overlay has finished closing.
     *
     * @slot - Fallback content rendered in place of the media when no `src` is set.
     * @slot image - Replaces the built-in `<img>` (e.g. a video, canvas or `zn-icon`).
     * @slot caption - Replaces the caption text.
     * @slot badge - Content pinned to the bottom-left of the media (e.g. a play indicator). Badges take
     *  no pointer events and are held back on opacity, so they read as information about the asset
     *  rather than as something to click.
     * @slot actions - Controls pinned to the bottom-right of the media (e.g. a download button). Each
     *  slotted element becomes its own chip, so several actions read as separate icons on the thumbnail
     *  rather than one grouped pill. This sits outside the thumbnail's link, so buttons and links here
     *  behave normally and never select the thumbnail or follow its `href`.
     * @slot preview - Replaces the preview media (e.g. a `<video>` for the full-size asset).
     *
     * @csspart base - The component's base wrapper.
     * @csspart link - The anchor (or div) covering the media and caption.
     * @csspart media - The fixed aspect-ratio media frame.
     * @csspart image - The built-in image element.
     * @csspart overlay - The layer holding the badge, actions and preview button.
     * @csspart badge - The bottom-left badge container.
     * @csspart actions - The bottom-right actions container.
     * @csspart preview-button - The built-in preview trigger, when `preview-trigger="button"`.
     * @csspart caption - The caption beneath the media.
     * @csspart preview - The preview `<dialog>`.
     * @csspart preview-backdrop - The full-screen backdrop behind the preview.
     * @csspart preview-frame - The rounded panel the preview media sits in.
     * @csspart preview-image - The full-size image inside the preview.
     * @csspart preview-close - The preview's close button.
     *
     * @cssproperty --zn-thumbnail-aspect-ratio - Aspect ratio of the media frame. Defaults to 16 / 9. The
     *  `aspect-ratio` attribute sets this on the thumbnail itself; set the property on any ancestor
     *  (including a `zn-thumbnail-group`) to apply it to every thumbnail beneath it.
     * @cssproperty --zn-thumbnail-radius - Corner radius of the media frame.
     * @cssproperty --zn-thumbnail-preview-aspect-ratio - Overrides the measured aspect ratio of the preview
     *  panel. By default the panel takes the asset's own ratio so it wraps the image exactly.
     * @cssproperty --zn-thumbnail-preview-max-width - Largest width the preview may take. Defaults to 70vw.
     * @cssproperty --zn-thumbnail-preview-max-height - Largest height the preview may take. Defaults to 70vh.
     * @cssproperty --zn-thumbnail-preview-radius - Corner radius of the preview panel.
     * @cssproperty --zn-thumbnail-chip-radius - Corner radius of a badge, action or preview chip.
     * @cssproperty --zn-thumbnail-chip-background - Background of a badge, action or preview chip.
     * @cssproperty --zn-thumbnail-chip-background-hover - Hover background of an action or preview chip.
     * @cssproperty --zn-thumbnail-chip-color - Foreground colour of a badge, action or preview chip.
     * @cssproperty --zn-thumbnail-chip-gap - Gap between adjacent chips.
     * @cssproperty --zn-thumbnail-badge-opacity - Opacity of a badge, holding it back from the action
     *  chips beside it. Defaults to 0.65.
     * @cssproperty --zn-thumbnail-selected-color - Ring colour for the selected state.
     * @cssproperty --zn-thumbnail-active-color - Ring colour for the active state.
     */
    export default class ZnThumbnail extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
        };
        private readonly hasSlotController;
        /** Image URL for the built-in `<img>`. */
        src: string;
        /** Alternative text for the built-in image. Falls back to the caption. */
        alt: string;
        /** The title shown beneath the media. */
        caption: string;
        /**
         * Aspect ratio of the media frame, as any CSS `aspect-ratio` value (e.g. `1 / 1`, `4 / 3`).
         * Takes precedence over an inherited `--zn-thumbnail-aspect-ratio`. Defaults to `16 / 9`.
         */
        aspectRatio: string;
        /** Renders the thumbnail as a link to this URL. */
        href: string;
        /** Where to open `href` (e.g. `_blank`). */
        target: string;
        /**
         * URL of the full-size asset. Setting this enables the preview overlay, which grows out of the
         * thumbnail's position over a full-screen backdrop.
         */
        fullUri: string;
        /**
         * How the preview opens. `click` (the default) opens it when the thumbnail is activated; `button`
         * adds a dedicated expand control to the media instead, leaving clicks for selection or the link.
         */
        previewTrigger: 'click' | 'button';
        /** Accessible label for the built-in preview trigger and the preview overlay. */
        previewLabel: string;
        /** Identifier reported in the `zn-select` event detail and used for group selection. */
        value: string;
        /** Draws the selected ring. Managed automatically inside a `selectable` `zn-thumbnail-group`. */
        selected: boolean;
        /**
         * Draws the active ring — for the thumbnail currently in use (playing, open, being edited), as
         * distinct from the user's selection. Takes the ring colour when a thumbnail is both active and
         * selected. Recolour it with `--zn-thumbnail-active-color`.
         */
        active: boolean;
        /** Set by `zn-thumbnail-group` when it manages selection, so the thumbnail reads as clickable. */
        selectable: boolean;
        /** Dims the thumbnail and blocks selection, navigation and preview. */
        disabled: boolean;
        /** Icon rendered in the bottom-left badge when the `badge` slot is empty. */
        icon: string;
        /** Hides the caption row, leaving just the media frame. */
        hideCaption: boolean;
        private _previewOpen;
        /** Aspect ratio (width / height) measured from the asset, so the preview wraps it exactly. */
        private _previewRatio;
        private _media;
        private _image;
        private _previewImage;
        private _preview;
        private _previewFrame;
        private _previewBackdrop;
        private _previewClose;
        /** The media rect captured when the preview opened, so the grow animation starts from the thumbnail. */
        private _origin;
        private _animating;
        disconnectedCallback(): void;
        private _isLink;
        private get _previewable();
        /** True when activating the thumbnail itself should open the preview. */
        private get _previewOnActivate();
        /**
         * The asset's real aspect ratio, so the preview panel wraps the image instead of letterboxing it
         * inside a fixed-ratio box. The full-size image is preferred, but it usually hasn't loaded when
         * the preview opens — the already-loaded thumbnail shares the asset's ratio, and the rendered
         * media box is the last resort for slotted media that can't be measured.
         */
        private _resolveRatio;
        /** Opens the preview overlay. */
        showPreview(): Promise<void>;
        /** Closes the preview overlay. */
        hidePreview(): Promise<void>;
        private _animatePreview;
        /** Maps the preview panel onto the thumbnail's box, so the panel appears to grow out of it. */
        private _collapsedTransform;
        private _activate;
        private _handleClick;
        private _handleKeyDown;
        private _handlePreviewButtonClick;
        private _handlePreviewCancel;
        private _handleBackdropClick;
        private _handlePreviewImageLoad;
        render(): import("lit-html").TemplateResult;
    }
}
declare module "components/thumbnail/index" {
    import ZnThumbnail from "components/thumbnail/thumbnail.component";
    export * from "components/thumbnail/thumbnail.component";
    export default ZnThumbnail;
    global {
        interface HTMLElementTagNameMap {
            'zn-thumbnail': ZnThumbnail;
        }
    }
}
declare module "components/thumbnail-group/thumbnail-group.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import { OverlayScrollbarController } from "internal/overlay-scrollbar";
    import ZincElement from "internal/zinc-element";
    /**
     * @summary Lays a set of `zn-thumbnail` elements out as a single scrollable row, with a
     * "Show All" toggle that expands them into a wrapping grid.
     * @documentation https://zinc.style/components/thumbnail-group
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-thumbnail
     *
     * @event zn-expand - Emitted when the group expands into the full grid.
     * @event zn-collapse - Emitted when the group collapses back to a single row.
     * @event zn-change - Emitted when the selected thumbnail changes (`selectable` groups only).
     *
     * @slot - One or more `zn-thumbnail` elements.
     * @slot caption - Replaces the heading text.
     * @slot actions - Extra content in the header, before the toggle.
     *
     * @csspart base - The component's base wrapper.
     * @csspart header - The header row holding the caption and toggle.
     * @csspart caption - The heading text.
     * @csspart toggle - The show all / show less button.
     * @csspart items - The scrolling row / expanded grid that holds the thumbnails.
     *
     * @cssproperty --zn-thumbnail-width - Track width of a thumbnail. Defaults to 180px. Also settable
     *  with the `thumbnail-width` attribute.
     * @cssproperty --zn-thumbnail-gap - Gap between thumbnails. Also settable with the `gap` attribute.
     * @cssproperty --zn-thumbnail-aspect-ratio - Aspect ratio of every thumbnail in the group. Also
     *  settable with the `aspect-ratio` attribute. Any `zn-thumbnail` custom property set here is
     *  inherited by the slotted thumbnails.
     */
    export default class ZnThumbnailGroup extends ZincElement {
        static styles: CSSResultGroup;
        protected readonly itemsScrollbar: OverlayScrollbarController;
        /** The heading shown at the top left of the group. */
        caption: string;
        /** Expands the group into the full wrapping grid. */
        expanded: boolean;
        /**
         * Total number of thumbnails in the underlying set, shown in the "Show All (n)" label. Set this when
         * the row only holds the first page of a larger set; otherwise the slotted thumbnails are counted.
         */
        total: number;
        /** Label of the expand toggle. The count is appended in brackets. */
        showAllLabel: string;
        /** Label of the collapse toggle. */
        showLessLabel: string;
        /** Never render the toggle, even when the row overflows. */
        hideToggle: boolean;
        /** Always render the toggle, even when every thumbnail already fits on the row. */
        alwaysToggle: boolean;
        /** Manages single selection across the slotted thumbnails. */
        selectable: boolean;
        /**
         * Aspect ratio for every thumbnail in the group, as any CSS `aspect-ratio` value (e.g. `1 / 1`).
         * Shorthand for setting `--zn-thumbnail-aspect-ratio` on the group. A thumbnail's own
         * `aspect-ratio` attribute still wins.
         */
        aspectRatio: string;
        /** Track width of each thumbnail (e.g. `140px`). Shorthand for `--zn-thumbnail-width`. */
        thumbnailWidth: string;
        /** Gap between thumbnails (e.g. `8px`). Shorthand for `--zn-thumbnail-gap`. */
        gap: string;
        /** The `value` of the selected thumbnail (`selectable` groups only). */
        value: string;
        private _overflowing;
        private _count;
        private _items;
        private _resizeObserver;
        connectedCallback(): void;
        disconnectedCallback(): void;
        protected firstUpdated(changed: PropertyValues): void;
        private _observe;
        protected updated(changed: PropertyValues): void;
        /**
         * Mirrors the shorthand attributes onto host custom properties. They go on the host rather than
         * anywhere in the shadow root because the thumbnails are light-DOM children — inheriting from the
         * host is the only way the values reach them.
         */
        private _syncCustomProperties;
        /** Expands the group into the full grid. */
        show(): void;
        /** Collapses the group back to a single row. */
        hide(): void;
        private get _thumbnails();
        private _handleSlotChange;
        private _sync;
        private _measure;
        private _handleSelect;
        private _handleToggle;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/thumbnail-group/index" {
    import ZnThumbnailGroup from "components/thumbnail-group/thumbnail-group.component";
    export * from "components/thumbnail-group/thumbnail-group.component";
    export default ZnThumbnailGroup;
    global {
        interface HTMLElementTagNameMap {
            'zn-thumbnail-group': ZnThumbnailGroup;
        }
    }
}
declare module "components/background/background.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnIcon from "components/icon/index";
    export type BackgroundImageStrength = 'soft' | 'medium' | 'full';
    export type BackgroundMotion = 'none' | 'drift' | 'breathe';
    export type BackgroundOverlay = 'none' | 'soft' | 'strong';
    export type BackgroundOverlayTone = 'light' | 'dark';
    /**
     * @summary Composes a colour, decorative image, image strength, optional motion and contrast overlay behind slotted content.
     *
     * @documentation https://zinc.style/components/background
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-icon
     *
     * @slot - Content displayed above the background layers.
     *
     * @csspart base - The component's full-size background canvas.
     * @csspart image - The decorative background image.
     * @csspart overlay - The contrast overlay between the image and content.
     * @csspart floating-icons - The non-interactive layer containing the floating icons.
     * @csspart floating-icon - Each floating `zn-icon`.
     * @csspart content - The wrapper around the default slot.
     *
     * @cssproperty --zn-background-color - Fallback colour when the `color` attribute is not set.
     * @cssproperty --zn-background-image-position - Position of the background image. Defaults to `center`.
     * @cssproperty --zn-background-overlay-angle - Direction of the overlay gradient. Defaults to `110deg`.
     * @cssproperty --zn-background-floating-icon-color - Colour of the floating icons. Defaults to `currentColor`.
     */
    export default class ZnBackground extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
        };
        private readonly resizeObserver;
        /** URL of the decorative background image. */
        image: string;
        /** CSS colour painted beneath the image. */
        color: string;
        /** Visibility of the image: `soft` (30%), `medium` (62%) or `full` (100%). */
        imageStrength: BackgroundImageStrength;
        /** Subtle animation applied to the image. Motion stops when reduced motion is requested. */
        motion: BackgroundMotion;
        /** Strength of the contrast gradient above the image. */
        overlay: BackgroundOverlay;
        /** Whether the overlay uses a light or dark contrast treatment. */
        overlayTone: BackgroundOverlayTone;
        /** Comma-separated Zinc icon names placed as ambient decoration. At most eight are rendered. */
        floatingIcons: string;
        /** Pauses background motion without changing the selected motion treatment. */
        paused: boolean;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/background/index" {
    import ZnBackground from "components/background/background.component";
    export * from "components/background/background.component";
    export default ZnBackground;
    global {
        interface HTMLElementTagNameMap {
            'zn-background': ZnBackground;
        }
    }
}
declare module "components/nav-item/nav-item.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnIcon from "components/icon/index";
    /**
     * @summary A selectable row in a `zn-nav-list`, with an optional description and count.
     * @documentation https://zinc.style/components/nav-list
     * @status experimental
     * @since 1.0
     *
     * @slot - The item's label.
     *
     * @csspart base - The component's base wrapper.
     * @csspart label - The label, truncated with an ellipsis.
     * @csspart description - The description shown below the label.
     * @csspart count - The count shown at the end of the row.
     * @csspart handle - The drag handle, shown when the list is sortable.
     */
    export default class ZnNavItem extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-icon': typeof ZnIcon;
        };
        /** A count shown at the end of the row, such as the number of entries in the group. */
        count: string;
        /** A line of detail shown below the label. */
        description: string;
        private readonly _classObserver;
        connectedCallback(): void;
        disconnectedCallback(): void;
        get selected(): boolean;
        private _syncSelected;
        private _handleKeyDown;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/nav-item/index" {
    import ZnNavItem from "components/nav-item/nav-item.component";
    export * from "components/nav-item/nav-item.component";
    export default ZnNavItem;
    global {
        interface HTMLElementTagNameMap {
            'zn-nav-item': ZnNavItem;
        }
    }
}
declare module "components/nav-list/nav-list.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import { FormControlController } from "internal/form";
    import { OverlayScrollbarController } from "internal/overlay-scrollbar";
    import ZincElement from "internal/zinc-element";
    import ZnInput from "components/input/index";
    import type { ZincFormControl } from "internal/zinc-element";
    import type ZnNavItem from "components/nav-item/index";
    /**
     * @summary The list side of a master–detail layout: a card of selectable groups shown beside the selected group's
     * contents. Place it in the `left` slot of `<zn-tabs gap>`, which switches the detail panels.
     * @documentation https://zinc.style/components/nav-list
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-input
     *
     * @slot - `zn-nav-item` elements.
     * @slot actions - Actions in the card's header, beside the caption.
     *
     * @csspart base - The component's base wrapper.
     * @csspart header - The header holding the caption and actions.
     * @csspart search - The wrapper around the search input.
     * @csspart list - The scrolling list of items.
     * @csspart empty - The message shown when the search matches nothing.
     *
     * @cssproperty --zn-nav-list-width - The width of the card beside the detail.
     * @cssproperty --zn-nav-list-max-height - Caps the card's height; the list scrolls beyond it.
     *
     * @event zn-change - Emitted when a sortable list's items have been moved.
     * @event zn-reorder - Emitted when a sortable list's items have been moved.
     */
    export default class ZnNavList extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        protected readonly listScrollbar: OverlayScrollbarController;
        static dependencies: {
            'zn-input': typeof ZnInput;
        };
        protected readonly formControlController: FormControlController;
        private readonly hasSlotController;
        private readonly reorderController;
        /** Shows a search input that filters the items by their label. */
        searchable: boolean;
        searchPlaceholder: string;
        /** Shown when the search matches no items. */
        emptyLabel: string;
        /** A heading for the card, shown with the `actions` slot above the items. */
        caption: string;
        /** Draws the items as full-width rows split by dividers, marking the selected one with a bar on its edge. */
        divide: boolean;
        /** Lets the items be dragged, or moved with Alt+Arrow keys, into a new order. */
        sortable: boolean;
        /** Submits the order as `[{key, priority}]` JSON, keyed by each item's `value` (or `tab`), counting from 1. */
        name: string;
        /** Associates the list with a form by id. */
        form: string;
        disabled: boolean;
        /**
         * When set, the form is submitted after each reorder, to this URL or, when empty, the form's own action.
         */
        formAction: string;
        private _query;
        private readonly _selectionObserver;
        get validity(): ValidityState;
        get validationMessage(): string;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private get _items();
        private get _visibleItems();
        private _key;
        private _item;
        /** The order as `[{key, priority}]` JSON. */
        get value(): string;
        /** The order as `{key, priority}` pairs, counting from 1. */
        getPriorityMap(): {
            key: string;
            priority: number;
        }[];
        /** @internal ReorderHost: the items' keys in order. */
        reorderKeys(): string[];
        /** @internal ReorderHost: puts the items in a new order. */
        applyReorder(keys: string[]): void;
        /** @internal ReorderHost: the row drawn for an item. */
        reorderRow(key: string): ZnNavItem | null;
        /** @internal ReorderHost: whether an item is pinned where it is. */
        reorderLocked(key: string): boolean;
        /** The key of the item an event happened on, when it is one of this list's. */
        private _eventKey;
        private _handleSlotChange;
        private _syncItems;
        protected updated(changed: PropertyValues): void;
        /** Rounds a divided list's placeholder into the card corners it moves into while dragging. */
        private _syncDragCorners;
        /** Keeps a single tab stop in the list (none when disabled): the selected item when it is visible, otherwise the first. */
        private _syncTabStops;
        private _handleSearch;
        private _handleKeyDown;
        private _handlePointerDown;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(_message?: string): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/nav-list/index" {
    import ZnNavList from "components/nav-list/nav-list.component";
    export * from "components/nav-list/nav-list.component";
    export default ZnNavList;
    global {
        interface HTMLElementTagNameMap {
            'zn-nav-list': ZnNavList;
        }
    }
}
declare module "components/avatar-group/avatar-group.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnTooltip from "components/tooltip/index";
    /**
     * @summary Overlapping avatars that show each person's name on hover, collapsing any past `max` into a "+N" count.
     * @documentation https://zinc.style/components/avatar-group
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-tooltip
     *
     * @slot - `zn-icon` avatars. Each one's tooltip shows its `alt`, or its `src` when it has none.
     *
     * @csspart base - The component's base wrapper.
     * @csspart overflow - The "+N" count standing in for the avatars past `max`.
     *
     * @cssproperty --zn-avatar-ring-color - The ring that separates overlapping avatars; defaults to the panel surface.
     */
    export default class ZnAvatarGroup extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-tooltip': typeof ZnTooltip;
        };
        /** The most avatars to show; the rest are counted in a "+N" avatar whose tooltip lists them. 0 shows them all. */
        max: number;
        private _avatars;
        constructor();
        connectedCallback(): void;
        private _syncAvatars;
        private _name;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/avatar-group/index" {
    import ZnAvatarGroup from "components/avatar-group/avatar-group.component";
    export * from "components/avatar-group/avatar-group.component";
    export default ZnAvatarGroup;
    global {
        interface HTMLElementTagNameMap {
            'zn-avatar-group': ZnAvatarGroup;
        }
    }
}
declare module "components/key-value/key-value.component" {
    import { type CSSResultGroup, type PropertyValues } from 'lit';
    import ZincElement, { type ZincFormControl } from "internal/zinc-element";
    /**
     * @summary Edits a list of name and value pairs, submitted as a JSON object.
     * @documentation https://zinc.style/components/key-value
     * @status experimental
     * @since 1.0
     *
     * @dependency zn-input
     * @dependency zn-select
     * @dependency zn-option
     * @dependency zn-button
     *
     * @event zn-change - Emitted when a pair is added, removed or edited.
     *
     * @slot label - The label. Alternatively, use the `label` attribute.
     * @slot help-text - Text under the pairs. Alternatively, use the `help-text` attribute.
     * @slot actions - Buttons shown beside the add button, wrapping below it when there is no room.
     *
     * @csspart base - The component's base wrapper.
     * @csspart row - Each name and value pair.
     */
    export default class ZnKeyValue extends ZincElement implements ZincFormControl {
        static styles: CSSResultGroup;
        private readonly hasSlotController;
        private readonly formControlController;
        name: string;
        /**
         * The pairs as a JSON object, such as `{"1": "{{recipient.firstName}}"}`. With `list`, the names as a JSON array,
         * such as `["10.0.0.0/24"]`.
         */
        value: string;
        /** The value a form reset restores, taken from the initial `value` attribute. */
        defaultValue: string;
        label: string;
        helpText: string;
        keyLabel: string;
        valueLabel: string;
        addText: string;
        /** Passed to each value input, so its slash menu can insert merge fields. */
        slashItems: string;
        /**
         * Makes each value a choice instead of free text: a JSON object of option values to labels, such as
         * `{"default": "System default", "auto": "Auto approve"}`. New rows take the first option.
         */
        valueOptions: Record<string, string> | null;
        /** Edits a plain list of names with no values, submitted as a JSON array. */
        list: boolean;
        form: string;
        disabled: boolean;
        private _rows;
        get validity(): ValidityState;
        get validationMessage(): string;
        checkValidity(): boolean;
        getForm(): HTMLFormElement | null;
        reportValidity(): boolean;
        setCustomValidity(): void;
        protected willUpdate(changed: PropertyValues): void;
        private get _defaultValue();
        private _emptyRow;
        private _withSpareRow;
        private _parse;
        private _serialise;
        private _update;
        private _edit;
        private _add;
        private _remove;
        private _renderValue;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/key-value/index" {
    import ZnKeyValue from "components/key-value/key-value.component";
    export * from "components/key-value/key-value.component";
    export default ZnKeyValue;
    global {
        interface HTMLElementTagNameMap {
            'zn-key-value': ZnKeyValue;
        }
    }
}
declare module "components/infinite-scroll/infinite-scroll.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnSkeleton from "components/skeleton/index";
    /**
     * @summary Loads further pages of server-rendered content as the user scrolls to the end.
     * @documentation https://zinc.style/components/infinite-scroll
     * @status experimental
     * @since 2.0
     *
     * @dependency zn-skeleton
     *
     * @event zn-load - Emitted after a page has been appended.
     * @event zn-finish - Emitted when a page comes back empty, so there is nothing more to load.
     * @event zn-error - Emitted when a page request fails. Loading stops.
     *
     * @slot - The first page of content. Later pages are appended here.
     * @slot loader - Placeholder content shown at the end while a page loads. Defaults to a skeleton bar.
     * @slot empty - Content shown once loading has finished with nothing to show, such as a `zn-empty-state`.
     *
     * @csspart loader - The default skeleton bar shown while a page loads.
     */
    export default class ZnInfiniteScroll extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-skeleton': typeof ZnSkeleton;
        };
        /**
         * The page URL, with `#page#` replaced by the page number to load. Changing it starts the list again: what was
         * loaded is cleared and the first page of the new URL loads.
         */
        uri: string;
        /**
         * The last page already rendered. The next request is for `page + 1`. When it isn't set and the component starts
         * empty, the first request is for page 1.
         */
        page: number;
        /** Set once there is nothing more to load. */
        finished: boolean;
        private loading;
        private sentinel;
        private observer?;
        private abort?;
        private scroller;
        private pageGiven?;
        connectedCallback(): void;
        private createObserver;
        /** Clears what has loaded and loads from the first page again, such as after the list's filters change. */
        reset(): Promise<void>;
        handleUriChange(): void;
        private items;
        disconnectedCallback(): void;
        private watchSentinel;
        private loadNext;
        private fadeIn;
        private stop;
        protected willUpdate(): void;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/infinite-scroll/index" {
    import ZnInfiniteScroll from "components/infinite-scroll/infinite-scroll.component";
    export * from "components/infinite-scroll/infinite-scroll.component";
    export default ZnInfiniteScroll;
    global {
        interface HTMLElementTagNameMap {
            'zn-infinite-scroll': ZnInfiniteScroll;
        }
    }
}
declare module "components/message-item/message-item.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    import ZnSkeleton from "components/skeleton/index";
    /**
     * @summary A row in a message list, such as an inbox: who it's from, when, a subject and a preview of the latest message.
     * @documentation https://zinc.style/components/message-item
     * @status experimental
     * @since 2.0
     *
     * @dependency zn-skeleton
     *
     * @slot avatar - An image or avatar shown at the start of the row.
     *
     * @csspart base - The component's base wrapper.
     * @csspart caption - Who the message is from, cut off with an ellipsis.
     * @csspart meta - The time or other detail at the end of the first line.
     * @csspart subject - The subject line.
     * @csspart preview - The preview of the latest message.
     *
     * @cssproperty --zn-message-item-padding - The row's padding.
     */
    export default class ZnMessageItem extends ZincElement {
        static styles: CSSResultGroup;
        static dependencies: {
            'zn-skeleton': typeof ZnSkeleton;
        };
        /** Who the message is from. */
        caption: string;
        /** A short detail at the end of the first line, such as how long ago the message arrived. */
        meta: string;
        /** A longer form of `meta`, shown on hover, such as the full date. */
        metaTitle: string;
        /** Draws `meta` in the error colour, such as for a missed deadline. */
        metaAlert: boolean;
        subject: string;
        /** One line of the latest message. */
        preview: string;
        /** A coloured stripe at the start of the row, marking the message's state. */
        accent: 'primary' | 'warning' | 'error' | 'success' | 'grey' | '';
        /** Draws the caption and subject bold, for a message nobody has read. */
        unread: boolean;
        /** Draws a placeholder in the row's shape, such as while more rows load. */
        loading: boolean;
        private readonly _classObserver;
        connectedCallback(): void;
        disconnectedCallback(): void;
        /** Whether zn-tabs has this row's panel open. */
        get selected(): boolean;
        private _syncSelected;
        /** The loaded rows beside this one, in order */
        private _rows;
        private _takeFocusStop;
        private _handleKeyDown;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/message-item/index" {
    import ZnMessageItem from "components/message-item/message-item.component";
    export * from "components/message-item/message-item.component";
    export default ZnMessageItem;
    global {
        interface HTMLElementTagNameMap {
            'zn-message-item': ZnMessageItem;
        }
    }
}
declare module "components/menu-group/menu-group.component" {
    import { type CSSResultGroup } from 'lit';
    import ZincElement from "internal/zinc-element";
    /**
     * @summary A navigation row with rows nested under it, joined by a line down from its icon, such as a department and
     * its queues in an app sidebar.
     * @documentation https://zinc.style/components/menu-group
     * @status experimental
     * @since 2.0
     *
     * @slot parent - The row the group hangs from.
     * @slot - The nested rows.
     *
     * @csspart children - The nested rows' container, which draws the line.
     *
     * @cssproperty --zn-menu-group-line-color - The line joining the nested rows to the parent.
     */
    export default class ZnMenuGroup extends ZincElement {
        static styles: CSSResultGroup;
        /** Hides the nested rows, except when one of them is the open page. */
        folded: boolean;
        /** Lays the group out for a collapsed sidebar, with no line or indent, following the shell's sidebar. */
        collapsed: boolean;
        hasActive: boolean;
        private readonly _rowObserver;
        private stopFollowingNavigation?;
        connectedCallback(): void;
        disconnectedCallback(): void;
        private _syncRows;
        render(): import("lit-html").TemplateResult<1>;
    }
}
declare module "components/menu-group/index" {
    import ZnMenuGroup from "components/menu-group/menu-group.component";
    export * from "components/menu-group/menu-group.component";
    export default ZnMenuGroup;
    global {
        interface HTMLElementTagNameMap {
            'zn-menu-group': ZnMenuGroup;
        }
    }
}
declare module "utilities/form" {
    export { clearFormStoreValues } from "internal/form";
}
declare module "events/zn-after-hide" {
    export type ZnAfterHideEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-after-hide': ZnAfterHideEvent;
        }
    }
}
declare module "events/zn-after-show" {
    export type ZnAfterShowEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-after-show': ZnAfterShowEvent;
        }
    }
}
declare module "events/zn-hide" {
    export type ZnHideEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-hide': ZnHideEvent;
        }
    }
}
declare module "events/zn-blur" {
    export type ZnBlurEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-blur': ZnBlurEvent;
        }
    }
}
declare module "events/zn-focus" {
    export type ZnFocusEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-focus': ZnFocusEvent;
        }
    }
}
declare module "events/zn-show" {
    export type ZnShowEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-show': ZnShowEvent;
        }
    }
}
declare module "events/zn-purchase" {
    export type ZnPurchaseEvent = CustomEvent<{
        value: string;
        setSuccess: () => void;
        setFailure: (message?: string) => void;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-purchase': ZnPurchaseEvent;
        }
    }
}
declare module "events/zn-redirect" {
    export type ZnRedirectEvent = CustomEvent<{
        url: string;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-redirect': ZnRedirectEvent;
        }
    }
}
declare module "events/zn-language-change" {
    export type ZnLanguageChangeEvent = CustomEvent<{
        language: string;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-language-change': ZnLanguageChangeEvent;
        }
    }
}
declare module "events/zn-reorder" {
    export type ZnReorderEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-reorder': ZnReorderEvent;
        }
    }
}
declare module "events/zn-accept" {
    export type ZnAcceptEvent = CustomEvent<{
        itemId: string;
        acceptUri: string;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-accept': ZnAcceptEvent;
        }
    }
}
declare module "events/zn-reject" {
    export type ZnRejectEvent = CustomEvent<{
        itemId: string;
        variant: string;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-reject': ZnRejectEvent;
        }
    }
}
declare module "events/zn-flow-change" {
    import type { FlowState } from "components/flow-builder/flow.types";
    export type ZnFlowChangeEvent = CustomEvent<{
        state: FlowState;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-flow-change': ZnFlowChangeEvent;
        }
    }
}
declare module "events/zn-flow-selection-change" {
    export type ZnFlowSelectionChangeEvent = CustomEvent<{
        nodeId: string | null;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-flow-selection-change': ZnFlowSelectionChangeEvent;
        }
    }
}
declare module "events/zn-flow-connect" {
    import type { FlowConnection } from "components/flow-builder/flow.types";
    export type ZnFlowConnectEvent = CustomEvent<{
        connection: FlowConnection;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-flow-connect': ZnFlowConnectEvent;
        }
    }
}
declare module "events/zn-page-change" {
    import type { PageState } from "components/page-builder/page.types";
    export type ZnPageChangeEvent = CustomEvent<{
        state: PageState;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-page-change': ZnPageChangeEvent;
        }
    }
}
declare module "events/zn-page-selection-change" {
    export type ZnPageSelectionChangeEvent = CustomEvent<{
        sectionId: string | null;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-page-selection-change': ZnPageSelectionChangeEvent;
        }
    }
}
declare module "events/zn-theme-change" {
    import type { ThemeEditorDevice, ThemeEditorMode } from "components/theme-editor/theme-editor.component";
    export type ZnThemeChangeEvent = CustomEvent<{
        values: {
            light: Record<string, unknown>;
            dark: Record<string, unknown>;
        };
        mode: ThemeEditorMode;
        device: ThemeEditorDevice;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-theme-change': ZnThemeChangeEvent;
        }
    }
}
declare module "events/zn-report-change" {
    export type ZnReportChangeEvent = CustomEvent<{
        type: string;
        groupBy: string;
        from: string;
        to: string;
        filter: string;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-report-change': ZnReportChangeEvent;
        }
    }
}
declare module "events/zn-theme-submit" {
    export type ZnThemeSubmitEvent = CustomEvent<{
        values: {
            light: Record<string, unknown>;
            dark: Record<string, unknown>;
        };
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-theme-submit': ZnThemeSubmitEvent;
        }
    }
}
declare module "events/zn-slash-select" {
    import type { SlashMenuItem } from "components/slash-menu/index";
    export type ZnSlashSelectEvent = CustomEvent<{
        item: SlashMenuItem;
        query: string;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-slash-select': ZnSlashSelectEvent;
        }
    }
}
declare module "events/zn-slash-insert" {
    import type { SlashMenuItem } from "components/slash-menu/index";
    export type ZnSlashInsertEvent = CustomEvent<{
        item: SlashMenuItem;
        value: string;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-slash-insert': ZnSlashInsertEvent;
        }
    }
}
declare module "events/zn-chart-click" {
    export type ZnChartClickEvent = CustomEvent<{
        seriesName: string;
        /** The clicked category, or the data item's name. */
        name: string;
        dataIndex: number;
        value: unknown;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-chart-click': ZnChartClickEvent;
        }
    }
}
declare module "events/zn-chart-zoom" {
    export type ZnChartZoomEvent = CustomEvent<{
        /** The range's first x-axis value: a category label on a category axis, or null when the whole data set shows. */
        from: string | number | null;
        to: string | number | null;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-chart-zoom': ZnChartZoomEvent;
        }
    }
}
declare module "events/zn-move" {
    export type ZnMoveEvent = CustomEvent<{
        item: HTMLElement;
        from: HTMLElement;
        to: HTMLElement;
        index: number;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-move': ZnMoveEvent;
        }
    }
}
declare module "events/zn-calendar-select" {
    import type { CalendarEvent } from "components/calendar/calendar";
    export type ZnCalendarSelectEvent = CustomEvent<{
        event: CalendarEvent;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-calendar-select': ZnCalendarSelectEvent;
        }
    }
}
declare module "events/zn-calendar-create" {
    export type ZnCalendarCreateEvent = CustomEvent<{
        start: string;
        end: string;
        allDay: boolean;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-calendar-create': ZnCalendarCreateEvent;
        }
    }
}
declare module "events/zn-calendar-navigate" {
    import type { CalendarView } from "components/calendar/calendar";
    export type ZnCalendarNavigateEvent = CustomEvent<{
        view: CalendarView;
        date: string;
        rangeStart: string;
        rangeEnd: string;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-calendar-navigate': ZnCalendarNavigateEvent;
        }
    }
}
declare module "events/zn-calendar-delete" {
    import type { CalendarEvent } from "components/calendar/calendar";
    export type ZnCalendarDeleteEvent = CustomEvent<{
        event: CalendarEvent;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-calendar-delete': ZnCalendarDeleteEvent;
        }
    }
}
declare module "events/events" {
    export type { ZnAfterHideEvent } from "events/zn-after-hide";
    export type { ZnAfterShowEvent } from "events/zn-after-show";
    export type { ZnHideEvent } from "events/zn-hide";
    export type { ZnBlurEvent } from "events/zn-blur";
    export type { ZnFocusEvent } from "events/zn-focus";
    export type { ZnInputEvent } from "events/zn-input";
    export type { ZnShowEvent } from "events/zn-show";
    export type { ZnPurchaseEvent } from "events/zn-purchase";
    export type { ZnRedirectEvent } from "events/zn-redirect";
    export type { ZnSearchChangeEvent } from "events/zn-search-change";
    export type { ZnLanguageChangeEvent } from "events/zn-language-change";
    export type { ZnReorderEvent } from "events/zn-reorder";
    export type { ZnAcceptEvent } from "events/zn-accept";
    export type { ZnRejectEvent } from "events/zn-reject";
    export type { ZnFlowChangeEvent } from "events/zn-flow-change";
    export type { ZnFlowSelectionChangeEvent } from "events/zn-flow-selection-change";
    export type { ZnFlowConnectEvent } from "events/zn-flow-connect";
    export type { ZnPageChangeEvent } from "events/zn-page-change";
    export type { ZnPageSelectionChangeEvent } from "events/zn-page-selection-change";
    export type { ZnThemeChangeEvent } from "events/zn-theme-change";
    export type { ZnReportChangeEvent } from "events/zn-report-change";
    export type { ZnThemeSubmitEvent } from "events/zn-theme-submit";
    export type { ZnSlashSelectEvent } from "events/zn-slash-select";
    export type { ZnSlashInsertEvent } from "events/zn-slash-insert";
    export type { ZnRepositionEvent } from "events/zn-reposition";
    export type { ZnChartClickEvent } from "events/zn-chart-click";
    export type { ZnChartZoomEvent } from "events/zn-chart-zoom";
    export type { ZnMoveEvent } from "events/zn-move";
    export type { ZnCalendarSelectEvent } from "events/zn-calendar-select";
    export type { ZnCalendarCreateEvent } from "events/zn-calendar-create";
    export type { ZnCalendarNavigateEvent } from "events/zn-calendar-navigate";
    export type { ZnCalendarDeleteEvent } from "events/zn-calendar-delete";
}
declare module "zinc" {
    export { default as Button } from "components/button/index";
    export { default as Icon } from "components/icon/index";
    export { default as AbsoluteContainer } from "components/absolute-container/index";
    export { default as Tooltip } from "components/tooltip/index";
    export { default as Popup } from "components/popup/index";
    export { default as Collapsible } from "components/collapsible/index";
    export { default as Alert } from "components/alert/index";
    export { default as ButtonGroup } from "components/button-group/index";
    export { default as ChatMessage } from "components/chat-message/index";
    export { default as ChatMessageAttachment } from "components/chat-message-attachment/index";
    export { default as Chip } from "components/chip/index";
    export { default as Well } from "components/well/index";
    export { default as CodeViewer } from "components/code-viewer/index";
    export { default as CopyButton } from "components/copy-button/index";
    export { default as DataTable } from "components/data-table/index";
    export { default as ReportTable } from "components/report-table/index";
    export { default as Cols } from "components/cols/index";
    export { default as Confirm } from "components/confirm/index";
    export { default as Dialog } from "components/dialog/index";
    export { default as Dropdown } from "components/dropdown/index";
    export { default as Menu } from "components/menu/index";
    export { default as MenuItem } from "components/menu-item/index";
    export { default as MenuLabel } from "components/menu-label/index";
    export { default as DefinedLabel } from "components/defined-label/index";
    export { default as EmptyState } from "components/empty-state/index";
    export { default as Note } from "components/note/index";
    export { default as Tile } from "components/tile/index";
    export { default as TileGroup } from "components/tile-group/index";
    export { default as TileProperty } from "components/tile-property/index";
    export { default as ChannelTile } from "components/channel-tile/index";
    export { default as Chart } from "components/chart/index";
    export { default as SimpleChart } from "components/simple-chart/index";
    export { default as ChartSwitcher } from "components/chart-switcher/index";
    export { default as Header } from "components/header/index";
    export { default as Navbar } from "components/navbar/index";
    export { default as Page } from "components/page/index";
    export { default as Tab } from "components/tab/index";
    export { default as IconPicker } from "components/icon-picker/index";
    export { default as InlineEdit } from "components/inline-edit/index";
    export { default as Pagination } from "components/pagination/index";
    export { default as VerticalStepper } from "components/vertical-stepper/index";
    export { default as Diff } from "components/diff/index";
    export { default as DiffRow } from "components/diff-row/index";
    export { default as Timer } from "components/timer/index";
    export { default as Tabs } from "components/tabs/index";
    export { default as Panel } from "components/panel/index";
    export { default as Table } from "components/table/index";
    export { default as Pane } from "components/pane/index";
    export { default as SplitPane } from "components/split-pane/index";
    export { default as Sidebar } from "components/sidebar/index";
    export { default as Sp } from "components/sp/index";
    export { default as Stepper } from "components/stepper/index";
    export { default as Stat } from "components/stat/index";
    export { default as ScrollContainer } from "components/scroll-container/index";
    export { default as QueryBuilder } from "components/query-builder/index";
    export { default as ProgressTile } from "components/progress-tile/index";
    export { default as ProgressBar } from "components/progress-bar/index";
    export { default as OrderTable } from "components/order-table/index";
    export { default as BulkActions } from "components/bulk-actions/index";
    export { default as Editor } from "components/editor/index";
    export { default as EditorTool } from "components/editor/modules/toolbar/tool/index";
    export { default as EditorQuickAction } from "components/editor/modules/context-menu/quick-action/index";
    export { default as EditorDialog } from "components/editor/modules/dialog/dialog.component";
    export { default as Toggle } from "components/toggle/index";
    export { default as Input } from "components/input/index";
    export { default as Select } from "components/select/index";
    export { default as Option } from "components/option/index";
    export { default as Textarea } from "components/textarea/index";
    export { default as Checkbox } from "components/checkbox/index";
    export { default as Datepicker } from "components/datepicker/index";
    export { default as DateRange } from "components/date-range/index";
    export { default as FormActions } from "components/form-actions/index";
    export { default as FormGroup } from "components/form-group/index";
    export { default as InputGroup } from "components/input-group/index";
    export { default as LinkedSelect } from "components/linked-select/index";
    export { default as Radio } from "components/radio/index";
    export { default as Rating } from "components/rating/index";
    export { default as RadioGroup } from "components/radio-group/index";
    export { default as File } from "components/file/index";
    export { default as CheckboxGroup } from "components/checkbox-group/index";
    export { default as Item } from "components/item/index";
    export { default as DataSelect } from "components/data-select/index";
    export { default as ColorSelect } from "components/color-select/index";
    export { default as ButtonMenu } from "components/button-menu/index";
    export { default as ContextMenu } from "components/context-menu/index";
    export { default as HoverContainer } from "components/hover-container/index";
    export { default as Slideout } from "components/slideout/index";
    export { default as DataTableFilter } from "components/data-table-filter/index";
    export { default as DataTableSort } from "components/data-table-sort/index";
    export { default as DataTableSearch } from "components/data-table-search/index";
    export { default as ActionBar } from "components/action-bar/index";
    export { default as ExpandingAction } from "components/expanding-action/index";
    export { default as PageNav } from "components/page-nav/index";
    export { default as StatusIndicator } from "components/status-indicator/index";
    export { default as SplitButton } from "components/split-button/index";
    export { default as SplitInput } from "components/split-input/index";
    export { default as Skeleton } from "components/skeleton/index";
    export { default as Style } from "components/style/index";
    export { default as ContentBlock } from "components/content-block/index";
    export { default as FilterWrapper } from "components/filter-wrapper/index";
    export { default as SettingsContainer } from "components/settings-container/index";
    export { default as FilterContainer } from "components/filter-container/index";
    export { default as Reveal } from "components/reveal/index";
    export { default as Typewriter } from "components/typewriter/index";
    export { default as Kanban } from "components/kanban/index";
    export { default as AudioSelect } from "components/audio-select/index";
    export { default as Translations } from "components/translations/index";
    export { default as Key } from "components/key/index";
    export { default as KeyContainer } from "components/key-container/index";
    export { default as AnimatedButton } from "components/animated-button/index";
    export { default as TranslationGroup } from "components/translation-group/index";
    export { default as TranslationGrid } from "components/translation-grid/index";
    export { default as TranslationField } from "components/translation-field/index";
    export { default as TranslationFields } from "components/translation-fields/index";
    export { default as OptGroup } from "components/opt-group/index";
    export { default as PriorityList } from "components/priority-list/index";
    export { default as MarkdownEditor } from "components/markdown-editor/index";
    export { default as RemarkdEditor } from "components/remarkd-editor/index";
    export { default as FlowBuilder } from "components/flow-builder/index";
    export { default as FlowSteps } from "components/flow-builder/modules/flow-steps/index";
    export { default as FlowStepGroup } from "components/flow-builder/modules/flow-step-group/index";
    export { default as FlowStep } from "components/flow-builder/modules/flow-step/index";
    export { default as FlowBranchConditions } from "components/flow-builder/modules/flow-branch-conditions/index";
    export { default as PageBuilder } from "components/page-builder/index";
    export { default as PagePaletteItem } from "components/page-builder/modules/page-palette-item/index";
    export { default as PageSectionCard } from "components/page-builder/modules/page-section-card/index";
    export { default as PreviewFrame } from "components/preview-frame/index";
    export { default as ThemeEditor } from "components/theme-editor/index";
    export { default as SlashMenu } from "components/slash-menu/index";
    export { default as SlashItem } from "components/slash-item/index";
    export { default as ScheduleBuilder } from "components/schedule-builder/index";
    export { default as ScheduleTimeline } from "components/schedule-timeline/index";
    export { default as Calendar } from "components/calendar/index";
    export { default as Thumbnail } from "components/thumbnail/index";
    export { default as ThumbnailGroup } from "components/thumbnail-group/index";
    export { default as Background } from "components/background/index";
    export { default as NavList } from "components/nav-list/index";
    export { default as NavItem } from "components/nav-item/index";
    export { default as AvatarGroup } from "components/avatar-group/index";
    export { default as Badge } from "components/badge/index";
    export { default as ColorPicker } from "components/color-picker/index";
    export { default as KeyValue } from "components/key-value/index";
    export { default as InfiniteScroll } from "components/infinite-scroll/index";
    export { default as MessageItem } from "components/message-item/index";
    export { default as MenuGroup } from "components/menu-group/index";
    export { default as Tray } from "components/tray/index";
    export { default as ZincElement } from "internal/zinc-element";
    export * from "utilities/on";
    export * from "utilities/query";
    export * from "utilities/lit-to-html";
    export * from "utilities/form";
    export * from "utilities/caret-position";
    export * from "events/events";
    export { setNavigationCollapsed, isNavigationCollapsed, onNavigationCollapse } from "utilities/navigation";
}
declare module "components/editor/modules/events/zn-command-select" {
    export type ZnCommandSelectEvent = CustomEvent<{
        item: HTMLElement;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-command-select': ZnCommandSelectEvent;
        }
    }
}
declare module "components/editor/modules/events/zn-dialog-header" {
    /**
     * Dispatched (composed, bubbling) by editor-dialog content that renders its
     * own header row, including a [dialog-closer] control. The dialog responds by
     * removing its floating chrome close button so content doesn't need to
     * reserve space for it.
     */
    export type ZnDialogHeaderEvent = CustomEvent<void>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-dialog-header': ZnDialogHeaderEvent;
        }
    }
}
declare module "components/editor/modules/events/zn-editor-update" {
    export type ZnEditorUpdateEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-editor-update': ZnEditorUpdateEvent;
        }
    }
}
declare module "components/remarkd-editor/feature-keys" {
    /**
     * The remarkd feature fixtures, from `node_modules/remarkd-js/requirements/features/`.
     * Regenerate with: ls node_modules/remarkd-js/requirements/features
     */
    export const FEATURE_KEYS: string[];
}
declare module "events/zn-after-collapse" {
    export type ZnAfterExpandEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-after-expand': ZnAfterExpandEvent;
        }
    }
}
declare module "events/zn-after-expand" {
    export type ZnAfterCollapseEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-after-collapse': ZnAfterCollapseEvent;
        }
    }
}
declare module "events/zn-cancel" {
    export type ZnCancelEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-cancel': ZnCancelEvent;
        }
    }
}
declare module "events/zn-clear" {
    export type ZnClearEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-clear': ZnClearEvent;
        }
    }
}
declare module "events/zn-close" {
    export type ZnCloseEvent = CustomEvent<{
        element: Element;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-close': ZnCloseEvent;
        }
    }
}
declare module "events/zn-collapse" {
    export type ZnCollapseEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-collapse': ZnCollapseEvent;
        }
    }
}
declare module "events/zn-copy" {
    export type ZnCopyEvent = CustomEvent<{
        value: string;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-copy': ZnCopyEvent;
        }
    }
}
declare module "events/zn-element-added" {
    export type ZnElementAddedEvent = CustomEvent<{
        element: Element;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-element-added': ZnElementAddedEvent;
        }
    }
}
declare module "events/zn-expand" {
    export type ZnExpandEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-expand': ZnExpandEvent;
        }
    }
}
declare module "events/zn-finish" {
    export type ZnFinishEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-finish': ZnFinishEvent;
        }
    }
}
declare module "events/zn-hover" {
    export type ZnHoverEvent = CustomEvent<{
        phase: 'start' | 'move' | 'end';
        value: number;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-hover': ZnHoverEvent;
        }
    }
}
declare module "events/zn-initial-focus" {
    export type ZnInitialFocusEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-initial-focus': ZnInitialFocusEvent;
        }
    }
}
declare module "events/zn-invalid" {
    export type ZnInvalidEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-invalid': ZnInvalidEvent;
        }
    }
}
declare module "events/zn-load" {
    export type ZnLoadEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-load': ZnLoadEvent;
        }
    }
}
declare module "events/zn-menu-ready" {
    export type ZnMenuReadyEvent = CustomEvent<{
        value: string;
        element: HTMLElement;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-menu-ready': ZnMenuReadyEvent;
        }
    }
}
declare module "events/zn-open" {
    export type ZnOpenEvent = CustomEvent<{
        element: Element;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-open': ZnOpenEvent;
        }
    }
}
declare module "events/zn-request-close" {
    export type ZnRequestCloseEvent = CustomEvent<{
        source: 'close-button' | 'keyboard' | 'overlay';
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-request-close': ZnRequestCloseEvent;
        }
    }
}
declare module "events/zn-sort-change" {
    export type ZnSortChangeEvent = CustomEvent<Record<PropertyKey, never>>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-sort-change': ZnSortChangeEvent;
        }
    }
}
declare module "events/zn-submit" {
    export type ZnSubmitEvent = CustomEvent<{
        value: string | string[];
        element: HTMLElement;
    }>;
    global {
        interface GlobalEventHandlersEventMap {
            'zn-submit': ZnSubmitEvent;
        }
    }
}
declare module "internal/test-drag" {
    /** The centre of an element. */
    export function centre(el: Element): {
        x: number;
        y: number;
    };
    /** Presses on an element and moves far enough to start dragging it. */
    export function startDrag(el: Element): void;
    export function dragTo(x: number, y: number): void;
    export function drop(x: number, y: number): void;
}
