/* Clearing variables */

import { getPositionIn, getPositionOut } from './offsetCalculator';
import getInlineOption from './getInlineOption';

const toCssTime = value => {
  const numberValue = Number(value);
  return isNaN(numberValue) ? value : `${numberValue}ms`;
};

const setStyleProperty = (node, property, value) => {
  if (typeof value === 'undefined' || value === null) {
    return;
  }

  node.style.setProperty(property, value);
};

const prepare = function($elements, options) {
  $elements.forEach((el, i) => {
    const mirror = getInlineOption(el.node, 'mirror', options.mirror);
    const once = getInlineOption(el.node, 'once', options.once);
    const id = getInlineOption(el.node, 'id');
    const duration = getInlineOption(el.node, 'duration');
    const delay = getInlineOption(el.node, 'delay');
    const customClassNames =
      options.useClassNames && el.node.getAttribute('data-aos');

    const animatedClassNames = [options.animatedClassName]
      .concat(customClassNames ? customClassNames.split(' ') : [])
      .filter(className => typeof className === 'string');

    if (options.initClassName) {
      el.node.classList.add(options.initClassName);
    }

    setStyleProperty(el.node, '--aos-duration', toCssTime(duration));
    setStyleProperty(el.node, '--aos-delay', toCssTime(delay));
    el.animated = animatedClassNames.some(className =>
      el.node.classList.contains(className)
    );

    el.position = {
      in: getPositionIn(el.node, options.offset, options.anchorPlacement),
      out: mirror && getPositionOut(el.node, options.offset)
    };

    el.options = {
      once,
      mirror,
      animatedClassNames,
      id
    };
  });

  return $elements;
};

export default prepare;
