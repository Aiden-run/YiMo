/**
 * YiMo UI Components - 自定义 Vue2 组件库
 * 替换 Element UI，提供 ym-* 组件 + $message/$confirm 兼容层
 */
(function (window) {
    var Vue = window.Vue;

    // HTML 转义：toast/confirm 使用 innerHTML 渲染，必须转义消息文本
    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // 弹窗/确认框栈：滚动锁可叠加，ESC 只关闭最上层弹窗
    var modalStack = [];
    var confirmCount = 0;
    function syncBodyScrollLock() {
        document.body.style.overflow = (modalStack.length > 0 || confirmCount > 0) ? 'hidden' : '';
    }

    // ==================== 图标字典（Remix Icon 字体图标） ====================
    // 图标名 -> Remix Icon 类名（字体文件本地托管于 lib/remixicon，见 remixicon.css）
    var Icons = {
        plus: 'add-line',
        refresh: 'refresh-line',
        check: 'check-line',
        search: 'search-line',
        edit: 'edit-line',
        trash: 'delete-bin-line',
        play: 'play-line',
        send: 'send-plane-line',
        stream: 'broadcast-line',
        loader: 'loader-4-line',
        x: 'close-line',
        chevronLeft: 'arrow-left-s-line',
        chevronRight: 'arrow-right-s-line',
        chevronDown: 'arrow-down-s-line',
        copy: 'file-copy-line',
        folder: 'folder-line',
        sun: 'sun-line',
        moon: 'moon-line',
        github: 'github-fill',
        swap: 'arrow-left-right-line',
        link: 'link',
        clock: 'time-line',
        star: 'star-fill'
    };

    // ==================== ym-icon 组件 ====================
    Vue.component('ym-icon', {
        props: {name: String, size: {type: String, default: '16'}},
        computed: {
            cls: function () {
                var icon = Icons[this.name];
                return icon ? 'ri-' + icon : '';
            }
        },
        template: '<i class="ym-icon" :class="cls" :style="{fontSize: size + \'px\'}" aria-hidden="true"></i>'
    });

    // ==================== ym-btn 组件 ====================
    Vue.component('ym-btn', {
        props: {
            type: {type: String, default: 'default'},
            size: {type: String, default: ''},
            icon: String,
            disabled: Boolean
        },
        computed: {
            cls: function () {
                var c = 'ym-btn ym-btn--' + this.type;
                if (this.size) c += ' ym-btn--' + this.size;
                if (this.disabled) c += ' is-disabled';
                return c;
            }
        },
        template: '<button type="button" :class="cls" :disabled="disabled" @click="$emit(\'click\')"><ym-icon v-if="icon" :name="icon" size="14"></ym-icon><span v-if="$slots.default" class="ym-btn__text"><slot></slot></span></button>'
    });

    // ==================== ym-form + ym-form-item ====================
    Vue.component('ym-form', {
        props: {model: Object, rules: Object, labelWidth: {type: String, default: '80px'}},
        data: function () {
            return {errors: {}};
        },
        provide: function () {
            return {ymForm: this};
        },
        methods: {
            validate: function (cb) {
                var self = this;
                return new Promise(function (resolve, reject) {
                    var errors = {};
                    if (self.rules) {
                        for (var field in self.rules) {
                            var rules = self.rules[field];
                            var val = self.model ? self.model[field] : undefined;
                            var isEmpty = val === '' || val == null || val === undefined ||
                                (typeof val === 'string' && val.trim() === '');
                            for (var i = 0; i < rules.length; i++) {
                                var rule = rules[i];
                                if (rule.required && isEmpty) {
                                    errors[field] = rule.message;
                                    break;
                                }
                            }
                        }
                    }
                    self.errors = errors;
                    var valid = Object.keys(errors).length === 0;
                    if (typeof cb === 'function') cb(valid);
                    valid ? resolve(true) : reject(errors);
                });
            },
            resetFields: function () {
                this.errors = {};
            }
        },
        template: '<form class="ym-form" @submit.prevent><slot></slot></form>'
    });

    Vue.component('ym-form-item', {
        props: {label: String, prop: String},
        inject: ['ymForm'],
        computed: {
            error: function () {
                return this.prop && this.ymForm ? this.ymForm.errors[this.prop] : '';
            },
            fieldValue: function () {
                return this.prop && this.ymForm && this.ymForm.model ? this.ymForm.model[this.prop] : undefined;
            }
        },
        watch: {
            // 用户修改字段后立即清除该字段的错误提示
            fieldValue: function () {
                if (this.prop && this.ymForm && this.ymForm.errors && this.ymForm.errors[this.prop]) {
                    this.$delete(this.ymForm.errors, this.prop);
                }
            }
        },
        template: '<div class="ym-form-item" :class="{\'has-error\': error}"><label class="ym-form-item__label" v-if="label">{{ label }}</label><div class="ym-form-item__content"><slot></slot><div class="ym-form-item__error" v-if="error">{{ error }}</div></div></div>'
    });

    // ==================== ym-modal 组件 ====================
    var modalSeq = 0;
    Vue.component('ym-modal', {
        props: {
            title: String,
            visible: Boolean,
            width: {type: String, default: '600px'},
            closeOnClickModal: {type: Boolean, default: true}
        },
        data: function () {
            return {modalId: ++modalSeq};
        },
        watch: {
            visible: function (val) {
                if (val) {
                    this.activate();
                } else {
                    this.deactivate();
                }
            }
        },
        mounted: function () {
            if (this.visible) this.activate();
        },
        beforeDestroy: function () {
            this.deactivate();
        },
        methods: {
            activate: function () {
                if (modalStack.indexOf(this.modalId) === -1) {
                    modalStack.push(this.modalId);
                }
                syncBodyScrollLock();
                if (this._escHandler) return;
                var self = this;
                this._escHandler = function (e) {
                    if (e.key !== 'Escape') return;
                    // 确认框打开时由确认框处理 ESC，避免连带关闭下层弹窗
                    if (document.querySelector('.ym-confirm-overlay.ym-confirm--show')) return;
                    if (modalStack[modalStack.length - 1] !== self.modalId) return;
                    self.$emit('update:visible', false);
                };
                document.addEventListener('keydown', this._escHandler);
            },
            deactivate: function () {
                var idx = modalStack.indexOf(this.modalId);
                if (idx > -1) {
                    modalStack.splice(idx, 1);
                }
                syncBodyScrollLock();
                if (this._escHandler) {
                    document.removeEventListener('keydown', this._escHandler);
                    this._escHandler = null;
                }
            },
            handleOverlayClick: function () {
                if (this.closeOnClickModal) {
                    this.$emit('update:visible', false);
                }
            }
        },
        template: '<transition name="ym-modal"><div class="ym-modal" v-if="visible"><div class="ym-modal__overlay" @click="handleOverlayClick"></div><div class="ym-modal__dialog" :style="{width: width}"><div class="ym-modal__header"><h3 class="ym-modal__title">{{ title }}</h3><button class="ym-modal__close" @click="$emit(\'update:visible\', false)"><ym-icon name="x" size="18"></ym-icon></button></div><div class="ym-modal__body"><slot></slot></div><div class="ym-modal__footer" v-if="$slots.footer"><slot name="footer"></slot></div></div></div></transition>'
    });

    // ==================== ym-pagination 组件 ====================
    Vue.component('ym-pagination', {
        props: {
            currentPage: Number,
            pageSize: Number,
            total: Number
        },
        computed: {
            totalPages: function () {
                return Math.ceil(this.total / this.pageSize) || 1;
            },
            pages: function () {
                var tp = this.totalPages;
                var cp = this.currentPage;
                var arr = [];
                if (tp <= 7) {
                    for (var i = 1; i <= tp; i++) arr.push(i);
                } else {
                    arr.push(1);
                    if (cp > 3) arr.push('...');
                    var start = Math.max(2, cp - 1);
                    var end = Math.min(tp - 1, cp + 1);
                    for (var j = start; j <= end; j++) arr.push(j);
                    if (cp < tp - 2) arr.push('...');
                    arr.push(tp);
                }
                return arr;
            }
        },
        methods: {
            go: function (p) {
                if (p >= 1 && p <= this.totalPages && p !== this.currentPage) {
                    this.$emit('current-change', p);
                }
            }
        },
        template: '<div class="ym-pagination" v-if="total > 0"><span class="ym-pagination__total">共 {{ total }} 条</span><button class="ym-pagination__btn" :disabled="currentPage <= 1" @click="go(currentPage - 1)"><ym-icon name="chevronLeft" size="14"></ym-icon></button><button v-for="p in pages" :key="p" :class="[\'ym-pagination__btn\', {\'is-active\': p === currentPage, \'is-dots\': p === \'...\'}]" :disabled="p === \'...\'" @click="typeof p === \'number\' && go(p)"><span>{{ p }}</span></button><button class="ym-pagination__btn" :disabled="currentPage >= totalPages" @click="go(currentPage + 1)"><ym-icon name="chevronRight" size="14"></ym-icon></button></div>'
    });

    // ==================== Toast 系统 ====================
    var YiMoToast = {
        container: null,
        items: [],
        _init: function () {
            if (this.container) return;
            this.container = document.createElement('div');
            this.container.className = 'ym-toast-container';
            document.body.appendChild(this.container);
        },
        show: function (message, type, duration) {
            this._init();
            type = type || 'info';
            duration = duration || 3000;
            var icons = {success: 'checkbox-circle-line', error: 'error-warning-line', warning: 'error-warning-line', info: 'information-line'};
            var el = document.createElement('div');
            el.className = 'ym-toast ym-toast--' + type;
            el.innerHTML = '<i class="ym-icon ri-' + (icons[type] || 'information-line') + '"></i><span class="ym-toast__msg">' + escapeHtml(message) + '</span>';
            this.container.appendChild(el);
            // 触发入场动画
            setTimeout(function () {
                el.classList.add('ym-toast--show');
            }, 10);
            // 自动消失
            var self = this;
            setTimeout(function () {
                el.classList.remove('ym-toast--show');
                setTimeout(function () {
                    if (el.parentNode) el.parentNode.removeChild(el);
                }, 300);
            }, duration);
        }
    };
    window.YiMoToast = YiMoToast;

    // ==================== Confirm 系统 ====================
    var YiMoConfirm = {
        show: function (opts) {
            var overlay = document.createElement('div');
            overlay.className = 'ym-confirm-overlay';
            var typeIcon = {warning: 'error-warning-line', error: 'error-warning-line', info: 'information-line', success: 'checkbox-circle-line'};
            var typeColor = {warning: 'var(--warning)', error: 'var(--danger)', info: 'var(--text-secondary)', success: 'var(--success)'};
            var t = opts.type || 'info';
            overlay.innerHTML =
                '<div class="ym-confirm">' +
                '<div class="ym-confirm__header">' +
                '<div class="ym-confirm__icon" style="color:' + (typeColor[t] || typeColor.info) + '">' +
                '<i class="ym-icon ri-' + (typeIcon[t] || typeIcon.info) + '" style="font-size:22px"></i>' +
                '</div>' +
                '<h3 class="ym-confirm__title">' + escapeHtml(opts.title || '提示') + '</h3>' +
                '</div>' +
                '<p class="ym-confirm__msg">' + escapeHtml(opts.message) + '</p>' +
                '<div class="ym-confirm__footer">' +
                '<button class="ym-btn ym-btn--default ym-btn--sm ym-confirm__cancel">' + escapeHtml(opts.cancelText || '取消') + '</button>' +
                '<button class="ym-btn ym-btn--' + (t === 'warning' || t === 'error' ? 'danger' : 'primary') + ' ym-btn--sm ym-confirm__ok">' + escapeHtml(opts.confirmText || '确定') + '</button>' +
                '</div></div>';
            document.body.appendChild(overlay);
            confirmCount++;
            syncBodyScrollLock();
            setTimeout(function () {
                overlay.classList.add('ym-confirm--show');
            }, 10);

            var closed = false;
            function close() {
                if (closed) return;
                closed = true;
                confirmCount = Math.max(0, confirmCount - 1);
                syncBodyScrollLock();
                overlay.classList.remove('ym-confirm--show');
                setTimeout(function () {
                    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
                }, 200);
            }

            function onEsc(e) {
                if (e.key === 'Escape') {
                    close();
                    document.removeEventListener('keydown', onEsc);
                    if (opts.onCancel) opts.onCancel();
                }
            }

            document.addEventListener('keydown', onEsc);
            overlay.querySelector('.ym-confirm__cancel').addEventListener('click', function () {
                close();
                document.removeEventListener('keydown', onEsc);
                if (opts.onCancel) opts.onCancel();
            });
            overlay.querySelector('.ym-confirm__ok').addEventListener('click', function () {
                close();
                document.removeEventListener('keydown', onEsc);
                if (opts.onConfirm) opts.onConfirm();
            });
            overlay.querySelector('.ym-confirm__overlay') || overlay.addEventListener('click', function (e) {
                if (e.target === overlay) {
                    close();
                    document.removeEventListener('keydown', onEsc);
                    if (opts.onCancel) opts.onCancel();
                }
            });
        }
    };
    window.YiMoConfirm = YiMoConfirm;

    // ==================== Vue.prototype 兼容层 ====================
    Vue.prototype.$message = function (opts) {
        if (typeof opts === 'string') return YiMoToast.show(opts, 'info');
        return YiMoToast.show(opts.message, opts.type || 'info');
    };
    ['success', 'error', 'warning', 'info'].forEach(function (t) {
        Vue.prototype.$message[t] = function (msg) {
            YiMoToast.show(msg, t);
        };
    });

    Vue.prototype.$confirm = function (message, title, options) {
        if (typeof title === 'object' && !options) {
            options = title;
            title = '提示';
        }
        title = title || '提示';
        options = options || {};
        return new Promise(function (resolve, reject) {
            YiMoConfirm.show({
                message: message,
                title: title,
                type: options.type || 'warning',
                confirmText: options.confirmButtonText || '确定',
                cancelText: options.cancelButtonText || '取消',
                onConfirm: function () {
                    resolve('confirm');
                },
                onCancel: function () {
                    reject('cancel');
                }
            });
        });
    };
})(window);

/* 邻近光泽：鼠标靠近两个元素之间时，两侧元素的相邻边缘同时亮起 */
(function () {
    var NEAR_SELECTOR = '.ym-btn, .ym-api-item, .ym-group-item, .ym-badge, .ym-pagination__btn, .ym-method, .ym-req__method, .ym-modal__close';
    var RADIUS = 96;
    var mx = -9999, my = -9999, pending = false;

    function apply() {
        pending = false;
        var nodes = document.querySelectorAll(NEAR_SELECTOR);
        for (var i = 0; i < nodes.length; i++) {
            var el = nodes[i];
            var r = el.getBoundingClientRect();
            if (!r.width || !r.height) {
                el.style.setProperty('--near', '0');
                continue;
            }
            var dx = Math.max(r.left - mx, 0, mx - r.right);
            var dy = Math.max(r.top - my, 0, my - r.bottom);
            var dist = Math.sqrt(dx * dx + dy * dy);
            var near = dist >= RADIUS ? 0 : Math.pow(1 - dist / RADIUS, 0.75);
            el.style.setProperty('--near', near.toFixed(3));
            el.style.setProperty('--mx', (mx - r.left).toFixed(1) + 'px');
            el.style.setProperty('--my', (my - r.top).toFixed(1) + 'px');
        }
    }

    function schedule() {
        if (!pending) {
            pending = true;
            window.requestAnimationFrame(apply);
        }
    }

    document.addEventListener('mousemove', function (e) {
        mx = e.clientX;
        my = e.clientY;
        schedule();
    }, { passive: true });
    document.addEventListener('mouseleave', function () {
        mx = -9999;
        my = -9999;
        schedule();
    });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
})();
