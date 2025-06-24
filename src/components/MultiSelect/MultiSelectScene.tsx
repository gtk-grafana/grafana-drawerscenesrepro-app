import React from 'react';

import {MetricFindValue, SelectableValue} from '@grafana/data';
import {
  AdHocFiltersVariable,
  ControlsLabel,
  SceneComponentProps,
  sceneGraph,
  SceneObject,
  SceneObjectBase,
  SceneObjectState,
  SceneVariableValueChangedEvent,
} from '@grafana/scenes';
import {Icon, MultiSelect} from '@grafana/ui';
type ChipOption = MetricFindValue & { selected?: boolean };
export const VAR_LEVELS = 'levels'
export const LEVEL_VARIABLE_VALUE = 'detected_level';

export interface LevelsVariableSceneState extends SceneObjectState {
  isLoading: boolean;
  isOpen: boolean;
  options?: ChipOption[];
}
export class MultiSelectVariable extends SceneObjectBase<LevelsVariableSceneState> {
  constructor(state: Partial<LevelsVariableSceneState>) {
    super({ ...state, isLoading: false, isOpen: false });

    this.addActivationHandler(this.onActivate.bind(this));
  }

  onActivate() {
    this.onFilterChange();

    this._subs.add(
      getLevelsVariable(this).subscribeToEvent(SceneVariableValueChangedEvent, () => {
        this.onFilterChange();
      })
    );
  }

  public onFilterChange() {
    const levelsVar = getLevelsVariable(this);
    this.setState({
      options: levelsVar.state.filters.map((filter) => ({
        selected: true,
        text: filter.valueLabels?.[0] ?? filter.value,
        value: filter.value,
      })),
    });
  }

  getTagValues = () => {
    this.setState({ isLoading: true });
    const levelsVar = getLevelsVariable(this);
    const levelsKeys = levelsVar?.state?.getTagValuesProvider?.(
      levelsVar,
      levelsVar.state.filters[0] ?? { key: LEVEL_VARIABLE_VALUE }
    );
    levelsKeys?.then((response) => {
      if (Array.isArray(response.values)) {
        this.setState({
          isLoading: false,
          options: response.values.map((value) => {
            return {
              selected: levelsVar.state.filters.some((filter) => filter.value === value.text),
              text: value.text,
              value: value.value ?? value.text,
            };
          }),
        });
      }
    });
  };

  updateFilters = (skipPublish: boolean, forcePublish?: boolean) => {
    const levelsVar = getLevelsVariable(this);
    const filterOptions = this.state.options?.filter((opt) => opt.selected);

    levelsVar.updateFilters(
      filterOptions?.map((filterOpt) => ({
        key: LEVEL_VARIABLE_VALUE,
        operator: '=',
        value: filterOpt.text,
      })) ?? [],
      { forcePublish, skipPublish }
    );
  };

  onChangeOptions = (options: SelectableValue[]) => {
    this.setState({
      options: this.state.options?.map((value) => {
        if (options.some((opt) => opt.value === value.value)) {
          return { ...value, selected: true };
        }
        return { ...value, selected: false };
      }),
    });

    if (!this.state.isOpen) {
      this.updateFilters(false);
    } else {
      this.updateFilters(true);
    }
  };

  openSelect = (isOpen: boolean) => {
    this.setState({ isOpen });
  };

  onCloseMenu = () => {
    this.openSelect(false);
    // Update filters and run queries on close
    this.updateFilters(false, true);
  };

  static Component = ({ model }: SceneComponentProps<MultiSelectVariable>) => {
    const { isLoading, isOpen, options } = model.useState();
    const levelsVar = getLevelsVariable(model);
    levelsVar.useState();

    return (
      <div>
        <ControlsLabel layout="vertical" label={'Log levels'} />
        <MultiSelect
          aria-label={'Log level filters'}
          prefix={<Icon size={'lg'} name={'filter'} />}
          placeholder={'All levels'}
          onChange={model.onChangeOptions}
          onCloseMenu={() => model.onCloseMenu()}
          onOpenMenu={model.getTagValues}
          onFocus={() => model.openSelect(true)}
          menuShouldPortal={true}
          isOpen={isOpen}
          isLoading={isLoading}
          isClearable={true}
          blurInputOnSelect={false}
          closeMenuOnSelect={false}
          openMenuOnFocus={true}
          showAllSelectedWhenOpen={true}
          hideSelectedOptions={false}
          value={options?.filter((v) => v.selected)}
          options={options?.map((val) => ({
            label: val.text,
            value: val.value,
          }))}
        />
      </div>
    );
  };
}

export function getLevelsVariable(scene: SceneObject) {
  return getAdHocFiltersVariable(VAR_LEVELS, scene);
}

export function getAdHocFiltersVariable(variableName: string, scene: SceneObject) {
  const variable = sceneGraph.lookupVariable(variableName, scene);

  if (!(variable instanceof AdHocFiltersVariable)) {
    throw new Error(`Could not get AdHocFiltersVariable ${variableName}. Variable not found.`);
  }
  return variable;
}

export const mockValues: MetricFindValue[] = [
  {
    value: 'warn',
    text: 'Warn'
  }, {
    value: 'error',
    text: 'Error'
  },
  {
    value: 'info',
    text: 'Info'
  },
  {
    value: 'debug',
    text: 'Debug'
  }
]


