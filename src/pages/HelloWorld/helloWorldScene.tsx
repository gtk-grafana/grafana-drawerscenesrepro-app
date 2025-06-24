import {
    AdHocFiltersVariable,
    EmbeddedScene,
    SceneFlexItem,
    SceneFlexLayout,
    SceneReactObject,
    SceneVariableSet
} from '@grafana/scenes';
import React, {useState} from 'react';
import {Button, Drawer} from "@grafana/ui";
import {mockValues, MultiSelectVariable, VAR_LEVELS} from "../../components/MultiSelect/MultiSelectScene.tsx";
import {VariableHide} from "@grafana/data";

export function helloWorldScene() {
    return new EmbeddedScene({
        body: new SceneFlexLayout({
            children: [
                new SceneReactObject({
                    component: TabsComponent
                })
            ],
        }),
    });
}

const embeddedScene = new EmbeddedScene({
    controls: [
        new AdHocFiltersVariable({
            allowCustomValue: true,
            label: 'Ad hoc filter',
            layout: "combobox",
        }),
    ],
    $variables: new SceneVariableSet({
        variables: [
            new AdHocFiltersVariable({
                applyMode: 'manual',
                hide: VariableHide.hideVariable,
                label: 'Error levels',
                layout: 'vertical',
                name: VAR_LEVELS,
                supportsMultiValueOperators: true,
                getTagKeysProvider: () => Promise.resolve({replace: true, values: mockValues}),
                getTagValuesProvider: () => Promise.resolve({replace: true, values: mockValues}),
            })
        ]
    }),
    body: new SceneFlexLayout({
        children: [
            new SceneFlexItem({
                body: new MultiSelectVariable({})
            })
        ]
    })
})

export function TabsComponent() {
    const [drawerOpen, setDrawerOpen] = useState(false)
    return (
        <section>
            <div>
                <Button onClick={() => setDrawerOpen(!drawerOpen)}>Show drawer</Button>
            </div>
            {drawerOpen &&
                <Drawer onClose={() => setDrawerOpen(false)}>
                    <embeddedScene.Component model={embeddedScene}/>
                </Drawer>
            }
            <embeddedScene.Component model={embeddedScene}/>
        </section>
    )
}
