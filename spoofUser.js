let wpRequire;
webpackChunkdiscord_app.push([[Symbol()], {}, (r) => r?.b && (wpRequire = r)]);

let findModule = p => Object.values(wpRequire.c).map(m => m?.exports).find(p);
let findModuleWithExport = p => Object.values(wpRequire.c).flatMap(m => {
    let exp = m?.exports || {};
    return !exp[Symbol.toStringTag] && (Object.values(exp));
}).find(p);

function afterPatch(obj, key, callback) {
    const orig = obj[key];
    if (orig) {
        obj[key] = function () {
            const res = orig.apply(this, arguments);
            callback(res);
            return res;
        };
    }
}

let reactJSXRuntime = findModule(e => e?.jsx && !e?.Fragment.length);
let storeModule = findModuleWithExport(e => e?.Store?.getAll);
let fluxDispatcher = findModuleWithExport(e => e?._sentryUtils?.addBreadcrumb);
let getStore = (name) => storeModule.Store.getAll().find(store => store.getName() == name);

let userStore = getStore("UserStore");

let buttonComponent = Object.values(findModule(e => {
    let lastFn = Object.values(e || {}).at(-1)?.toString?.();
    return Object.keys(e || {}).length === 7 && lastFn.includes("null") && lastFn.length == 26;
})).at(-1)

function spoofUser (targetId) {
    let spoofedUser = userStore.getUser(targetId);
    
    spoofedUser.isClaimed = () => true;
    spoofedUser.verified = true;
    
    fluxDispatcher.dispatch({ type: "CURRENT_USER_UPDATE", user: spoofedUser })
}

fluxDispatcher.subscribe("CONTEXT_MENU_OPEN", function (response) {
    let _renderLazy = response.contextMenu.renderLazy;

    response.contextMenu.renderLazy = async function () {
        let render = await _renderLazy.apply(this, arguments);

        return props => {
            const root = render(props);
            afterPatch(root, "type", res1 => {
                afterPatch(res1.props.children, "type", res2 => {
                    afterPatch(res2.props.children, "type", res3 => {
                        let items = res3?.props?.children?.[0].props?.children?.[4]?.props?.children;
                        let targetUser = res1?.props?.children?.props?.user?.id;

                        if (!items) items = res3?.props?.children;
                        
                        if (items && targetUser && items?.at(-1).id !== "spoof-user") {
                            items.push(reactJSXRuntime.jsx(buttonComponent, {
                                id: "spoof-user",
                                label: "Spoof User",
                                action: () => spoofUser(targetUser)
                            }));
                        }
                    });
                });
            });

            return root;
        };
    };
});
