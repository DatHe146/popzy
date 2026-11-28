//  Popzy
Popzy.elements = [];

function Popzy(options = {}) {
    this.opt = Object.assign(
        {
            closeMethods: ["button", "overlay", "escape"],
            destroyOnClose: true,
            cssClass: [],
            footer: false,
        },
        options,
    );
    this.template = document.querySelector(`#${this.opt.templateId}`);
    if (!this.template) {
        console.error(`#${this.opt.templateId} does not exist !!!`);
        return;
    }

    this._allowBackdropClose = this.opt.closeMethods.includes("overlay");
    this._allowEscapeClose = this.opt.closeMethods.includes("escape");
    this._allowButtonClose = this.opt.closeMethods.includes("button");

    this._handleEscapeKey = this._handleEscapeKey.bind(this);
    // let _scrollbarWidth;

    this._footerButtons = [];
}

Popzy.prototype._build = function () {
    const content = this.template.content.cloneNode(true);

    // create modal elements
    this._backdrop = document.createElement("div");
    this._backdrop.className = "Popzy-backdrop";

    const container = document.createElement("div");
    container.className = "Popzy-container";

    this.opt.cssClass.forEach((className) => {
        if (typeof className === "string") {
            container.classList.add(className);
        }
    });

    if (this._allowButtonClose) {
        // const clostBtn = document.createElement("button");
        // clostBtn.className = "Popzy-close";
        // clostBtn.innerHTML = "&times;";

        const closeBtn = this._createButton("&times;", "Popzy-close", () =>
            this.close(),
        );

        container.append(closeBtn);
        // attach event listeners
        // clostBtn.onclick = () => this.close();
    }

    const modalContent = document.createElement("div");
    modalContent.className = "Popzy-content";

    // append content and element
    modalContent.append(content);
    container.append(modalContent);
    if (this.opt.footer) {
        this._modalFooter = document.createElement("div");

        this._modalFooter.className = "Popzy-footer";

        this._renderFooterContent();

        this._renderFooterButton();

        container.append(this._modalFooter);
    }
    this._backdrop.append(container);
    document.body.append(this._backdrop);
};

Popzy.prototype.setFooterContent = function (html) {
    this._footerContent = html;
    this._renderFooterContent();
};

Popzy.prototype.addFooterButton = function (title, cssClass, callBack) {
    // const button = document.createElement("button");
    // button.innerHTML = title;
    // button.className = cssClass;
    // button.onclick = callBack;

    const button = this._createButton(title, cssClass, callBack);

    this._footerButtons.push(button);

    this._renderFooterButton();
};

Popzy.prototype._renderFooterContent = function () {
    if (this._modalFooter && this._footerContent) {
        this._modalFooter.innerHTML = this._footerContent;
    }
};

Popzy.prototype._renderFooterButton = function () {
    if (this._modalFooter) {
        this._footerButtons.forEach((button) => {
            this._modalFooter.append(button);
        });
    }
};

Popzy.prototype._createButton = function (title, cssClass, callBack) {
    const button = document.createElement("button");
    button.innerHTML = title;
    button.className = cssClass;
    button.onclick = callBack;

    return button;
};

Popzy.prototype.open = function () {
    Popzy.elements.push(this);

    if (!this._backdrop) {
        this._build();
    }
    setTimeout(() => {
        this._backdrop.classList.add("Popzy--show");
    }, 0);

    // disable scrolling
    if (Popzy.elements.length) {
        document.body.classList.add("Popzy--no-scroll");
        document.body.style.paddingRight = `${this._scrollbarWidth}px`;
    }

    if (this._allowBackdropClose) {
        this._backdrop.onclick = (e) => {
            if (e.target === this._backdrop) {
                this.close();
            }
        };
    }

    if (this._allowEscapeClose) {
        document.addEventListener("keydown", this._handleEscapeKey);
    }

    this._onTransitionEnd(this.opt.onOpen);

    return this._backdrop;
};

Popzy.prototype._handleEscapeKey = function (e) {
    const lastModal = Popzy.elements[Popzy.elements.length - 1];
    if (e.key === "Escape" && this === lastModal) {
        this.close();
    }
};

Popzy.prototype._onTransitionEnd = function (callback) {
    this._backdrop.ontransitionend = (e) => {
        if (e.propertyName !== "transform") return;
        if (typeof callback === "function") {
            callback();
        }
    };
};

Popzy.prototype.close = function (destroy = this.opt.destroyOnClose) {
    Popzy.elements.pop();

    this._backdrop.classList.remove("Popzy--show");

    if (this._allowEscapeClose) {
        document.removeEventListener("keydown", this._handleEscapeKey);
    }

    this._onTransitionEnd(() => {
        if (destroy && this._backdrop) {
            this._backdrop.remove(); // xoá phần tử khỏi dom
            this._backdrop = null;
            this._modalFooter = null;
        }

        document.body.classList.remove("Popzy--no-scroll");
        document.body.style.paddingRight = `${this._scrollbarWidth}px`;

        if (typeof this.opt.onClose === "function") this.opt.onClose();
    });
};

Popzy.prototype.destroy = function () {
    this.close(true);
};

Popzy.prototype._getScrollbarWidth = function () {
    if (this._scrollbarWidth) return this._scrollbarWidth;

    const div = document.createElement("div");
    Object.assign(div.style, {
        overflow: "scroll",
        position: "absolute",
        top: "-9999px",
    });
    document.body.appendChild(div);

    this._scrollbarWidth = div.offsetWidth - div.clientWidth;

    document.body.removeChild(div);

    return this._scrollbarWidth;
};

