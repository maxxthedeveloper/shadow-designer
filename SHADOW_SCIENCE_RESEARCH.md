# The Science of Realistic Shadows: A Comprehensive Technical Reference

## Research Summary

This document synthesizes findings from physics, perceptual psychology, computer graphics, and CSS rendering to establish the scientific foundation for building an advanced CSS shadow system. It covers how real shadows form and behave physically, how the human visual system interprets shadow information for depth perception, the mathematical models used in computer graphics to simulate soft shadows, how browsers render CSS box-shadow under the hood, and the state-of-the-art multi-layered shadow techniques pioneered by Tobias Ahlin, Josh Comeau, and others. Every formula, value, and technique cited here is grounded in published research, specifications, or battle-tested open-source implementations.

---

## 1. Physics of Light and Shadow

### 1.1 How Real Shadows Form: Umbra and Penumbra

When an opaque object blocks light from a source, it creates a shadow with distinct regions determined by the geometry of the light source, the occluder (blocking object), and the receiving surface.

**Umbra** (Latin: "shadow"): The innermost, darkest region where the light source is completely blocked by the occluder. An observer standing in the umbra sees no part of the light source. When the light source is a theoretical point source, the entire shadow is umbra -- perfectly sharp with no gradation.

**Penumbra** (Latin: paene "almost" + umbra "shadow"): The outer region where only a portion of the light source is obscured. An observer in the penumbra sees a partial eclipse of the light source. The penumbra is what gives shadows their soft edges. It exists because real light sources have physical extent (area), not zero size.

**Antumbra**: The region beyond the umbra where the occluder appears entirely within the light source's disk. This occurs when the occluder is smaller than the light source and the shadow extends far enough. Relevant for astronomical shadows but less so for UI design.

**Key physical principle**: Shadow softness is not a property of the shadow itself but a geometric consequence of the relative sizes and distances of the light source, occluder, and receiving surface.

### 1.2 Shadow Softness Changes with Distance from Surface

This is perhaps the single most important physical principle for realistic CSS shadows:

**A shadow is sharpest where the object touches the surface and progressively softer as it extends outward.**

The penumbra width (P) at any point on the receiving surface is given by similar triangles:

```
P = W_light * (d_surface / d_light)
```

Where:
- W_light = width/diameter of the light source
- d_surface = distance between the occluder and the receiving surface at that point
- d_light = distance from the light source to the occluder

More precisely, the PCSS (Percentage-Closer Soft Shadows) formula used in real-time 3D graphics:

```
W_penumbra = (d_receiver - d_blocker) * W_light / d_blocker
```

Where:
- W_penumbra = width of the penumbra (shadow softness)
- d_receiver = distance from light to the receiving surface
- d_blocker = distance from light to the blocking object
- W_light = size of the light source

**Implications for CSS shadows**:
- An element at elevation 0 (touching the surface) should have ZERO blur -- pure contact shadow
- As elevation increases, blur radius should increase proportionally
- The relationship is approximately linear for small elevations and becomes more pronounced at larger elevations
- This is why a single box-shadow with one blur value looks fake -- real shadows have variable softness

### 1.3 Shadow Offset from Light Source Angle and Elevation

The offset of a shadow is determined by the angle of the light source relative to the surface normal and the elevation of the object above the surface.

**Trigonometric model**:

```
shadow_length = elevation * tan(angle_from_vertical)
```

Or decomposed into x and y offsets for a light source at angle theta from vertical and azimuth phi:

```
x_offset = elevation * tan(theta) * cos(phi)
y_offset = elevation * tan(theta) * sin(phi)
```

For CSS, where the light source is typically above and slightly in front:

```
x_offset = distance * cos(angle_radians)
y_offset = distance * sin(angle_radians)
```

Where:
- distance = hypotenuse = sqrt(x^2 + y^2)
- angle = arcsin(y / distance)

**Practical example**:
- Light at 70 degrees from horizontal, distance of 9px
- sin(70) * 9 = 8.45 ~= 8px (y-offset)
- cos(70) * 9 = 3.08 ~= 3px (x-offset)
- CSS: `box-shadow: 3px 8px ...`

**Critical note**: Calculations must use radians in JavaScript:

```javascript
const angleRad = angleDeg * (Math.PI / 180);
const xOffset = distance * Math.cos(angleRad);
const yOffset = distance * Math.sin(angleRad);
```

### 1.4 Shadow Opacity/Density Changes with Elevation

As an object rises higher above a surface, its shadow undergoes three simultaneous changes:

1. **Offset increases**: The shadow moves further from the object (proportional to elevation * tan(light_angle))
2. **Blur increases**: The penumbra widens (proportional to elevation for constant light source size)
3. **Opacity decreases**: The shadow becomes lighter/more transparent

The opacity decrease follows from the inverse-square law of light. As the shadow is cast from a higher elevation, the penumbral region spreads over a larger area, distributing the same "amount of darkness" across more pixels. The perceived density at any point decreases roughly as:

```
opacity_at_elevation = base_opacity / (1 + k * elevation)
```

Where k is a constant determined by the light source size and scene geometry.

Material Design models this through its elevation scale, where the key shadow layer's opacity decreases from 0.37 at Z1 to 0.15 at Z5 while the ambient layer stays constant at 0.30.

### 1.5 Ambient Occlusion vs Directional Shadows

Real-world lighting produces two fundamentally different types of shadows:

**Directional Shadows (Cast Shadows / Key Shadows)**:
- Produced by specific light sources (sun, lamp, overhead light)
- Have defined direction based on light position
- Show clear umbra/penumbra structure
- Move and change with light source position
- In CSS: represented by box-shadow with non-zero x/y offsets

**Ambient Occlusion (AO)**:
- Produced by general environmental/ambient light coming from all directions
- Not directional -- darkens areas where surfaces are close together
- Simulates how crevices, corners, and contact points receive less ambient light
- Independent of any specific light source position
- In CSS: represented by box-shadow with zero or near-zero offsets but with blur

**Contact Shadows**:
A specific manifestation of ambient occlusion where an object meets a surface. The tightest, darkest shadow right at the base of an object. In CSS, this is a small blur, small offset, relatively high opacity shadow.

**The two-shadow model** (used by Material Design and recommended for realistic UI):
1. **Key shadow**: Directional, with offset matching the light angle. Sharper, darker near the base.
2. **Ambient shadow**: Non-directional (centered), larger blur, lower opacity. Simulates environmental light occlusion.

Material Design's literal implementation:
- Key light: positioned directly above, slightly in front. Creates shadows with clear vertical offset.
- Ambient light: omnidirectional. Creates shadows that spread equally in all directions.

---

## 2. Perceptual Science

### 2.1 How Humans Perceive Depth Through Shadows

Shadows are one of the most powerful **monocular depth cues** in the human visual system. Unlike binocular cues (which require two eyes), shadow-based depth perception works with a single eye, making it fundamental to how we interpret flat screens and images.

The human visual system uses shadows in several ways:

**Shape-from-shading**: The gradation of light across a surface tells us about its 3D shape. A sphere looks round because of how light falls off across its surface.

**Cast shadow position**: The position and size of a cast shadow tells us the spatial relationship between objects. A shadow that is far from an object indicates the object is elevated; a shadow that overlaps or is adjacent indicates the object is close to the surface.

**Shadow sharpness as distance signal**: Humans intuitively interpret sharp shadows as "close to surface" and diffuse shadows as "elevated/floating." This is consistent with the physics described in Section 1.2.

**Assumed light direction**: The human visual system has a strong prior assumption that light comes from above (and slightly from the left, in Western cultures). Experiments show that when images are flipped upside-down, bumps appear as dents and vice versa because the brain's assumed light direction is violated. This is why UI shadows typically use positive y-offsets (shadow falls downward).

**Shadow as grouping cue**: Shadows help us separate figure from ground. An element with a shadow is perceived as being in front of and separate from its background.

### 2.2 Weber-Fechner Law and Shadow Perception

The Weber-Fechner laws are foundational to psychophysics and directly relevant to shadow design:

**Weber's Law**: The just-noticeable difference (JND) between two stimuli is proportional to the magnitude of the stimuli. Mathematically:

```
delta_S / S = k (constant)
```

Where delta_S is the smallest detectable change in stimulus S.

**Fechner's Law**: The subjective sensation (perception) is proportional to the logarithm of the stimulus intensity:

```
P = k * ln(S)
```

Where P is perceived intensity and S is actual physical stimulus intensity.

**Application to shadow design**:

1. **Logarithmic shadow scaling**: Because human perception follows a logarithmic curve, shadow elevation levels should NOT be spaced linearly. Instead, they should follow an exponential or power curve in their physical values to create perceptually uniform steps. For example, if you want 5 elevation levels that "feel" evenly spaced:

```
Level 1: blur 1px   (perceived step 1)
Level 2: blur 2px   (perceived step 2)
Level 3: blur 4px   (perceived step 3)
Level 4: blur 8px   (perceived step 4)
Level 5: blur 16px  (perceived step 5)
```

This exponential doubling (2^n) creates roughly equal perceptual steps because humans perceive intensity logarithmically.

2. **Opacity scaling**: The same principle applies to opacity. Going from 0.20 to 0.15 opacity is MORE perceptually noticeable than going from 0.05 to 0.00. This is why Material Design's key shadow opacity scale (0.37, 0.20, 0.19, 0.17, 0.15) has diminishing steps.

3. **Why small shadows need more precision**: At low elevations (small shadows), humans are more sensitive to changes. A 1px difference in blur is highly noticeable at blur=2px but imperceptible at blur=50px. Shadow systems should have finer granularity at low elevations.

### 2.3 Why Layered Shadows Look More Realistic Than Single Shadows

A single CSS box-shadow applies a uniform Gaussian blur across the entire shadow. Real shadows are NOT uniformly blurred:
- They are sharp near the contact point
- They soften progressively with distance
- They have different density at different points

**Why layering works**: When you stack multiple shadows with different blur radii and offsets, their combined visual output approximates the natural gradient of a real shadow:

- **Small blur layer** (e.g., `0 1px 1px`): Simulates the sharp contact shadow near the base
- **Medium blur layers** (e.g., `0 4px 4px`, `0 8px 8px`): Simulate the transitional penumbra region
- **Large blur layer** (e.g., `0 16px 16px`): Simulates the diffuse outer penumbra

The composite result has a non-uniform blur profile that closely matches real shadow physics, whereas a single shadow with a medium blur value looks uniformly soft everywhere -- a dead giveaway of artificiality.

Additionally, layering allows you to combine the two fundamental shadow types:
1. **Ambient layer**: Low opacity, no/minimal offset, large blur -- simulates environmental light
2. **Directional layer**: Higher opacity, clear offset, medium blur -- simulates key light

This ambient + directional model is impossible with a single shadow.

### 2.4 The Role of Shadow Color

**Shadows are not black**. This is one of the most common mistakes in UI shadow design.

**Physical reality**: Shadows are areas where direct light is blocked, but ambient light still reaches them. The color of a shadow is the color of the ambient light minus the direct light. Outdoors:
- Direct sunlight is warm (yellow-white, ~5000-6500K)
- Ambient light (scattered sky light) is cool (blue, ~7000-10000K)
- Therefore, outdoor shadows have a blue tint

Indoor shadows similarly take on the complementary tint of the ambient light. Under warm tungsten lighting, shadows appear relatively cool/blue. Under cool fluorescent lighting, shadows appear relatively warm.

**Perceptual science**: The human visual system uses chromatic adaptation to interpret shadow color. We "discount" the overall illuminant color and perceive shadows as having a hue complementary to the dominant light. This is why a `rgba(0,0,0,0.2)` shadow on a warm beige background looks "dirty" or "muddy" -- it desaturates the background color without respecting the ambient light color.

**Best practice for CSS**: Match shadow color to the background hue while reducing saturation and lightness:

```css
/* Background: hsl(220, 100%, 80%) - light blue */
/* Shadow: hsl(220, 60%, 50%) - darker, less saturated blue */
--shadow-color: 220deg 60% 50%;
box-shadow: 0 4px 8px hsl(var(--shadow-color) / 0.2);
```

This approach:
- Preserves the color vibrancy of the background
- Creates shadows that look natural and integrated
- Avoids the "gray veil" effect of pure black shadows
- Respects the physics of how colored light creates colored shadows

For dark backgrounds, shadow color should be deeper/darker versions of the background. For very dark UIs, shadows may need to be nearly black, but still benefit from slight hue tinting.

---

## 3. Mathematical Models for Shadows

### 3.1 Calculating Shadow Blur from Elevation

The fundamental relationship between elevation and shadow blur:

```
blur = base_blur + (elevation * blur_scale_factor)
```

But for perceptually uniform steps (accounting for Weber-Fechner), use exponential scaling:

```javascript
function calculateBlur(elevation, maxElevation, maxBlur) {
  // Exponential scaling for perceptually uniform steps
  const normalizedElevation = elevation / maxElevation; // 0 to 1
  return maxBlur * Math.pow(normalizedElevation, 2); // quadratic
  // Or for more dramatic scaling:
  // return maxBlur * Math.pow(2, normalizedElevation * Math.log2(maxBlur)) / maxBlur;
}
```

The doubling pattern (1, 2, 4, 8, 16, 32) used by Tobias Ahlin and others is an approximation of exponential scaling with base 2:

```
blur_at_layer_i = base_blur * 2^i
```

Where i is the layer index (0-based).

### 3.2 Calculating Shadow Offset from Light Angle

Given a light source angle and desired elevation:

```javascript
function calculateOffset(elevation, lightAngleDeg, lightAzimuthDeg) {
  const theta = lightAngleDeg * (Math.PI / 180); // angle from vertical
  const phi = lightAzimuthDeg * (Math.PI / 180); // rotation around vertical

  const shadowLength = elevation * Math.tan(theta);

  const xOffset = shadowLength * Math.sin(phi);
  const yOffset = shadowLength * Math.cos(phi);

  return { x: Math.round(xOffset * 10) / 10, y: Math.round(yOffset * 10) / 10 };
}

// Example: light at 30deg from vertical, coming from directly above (0 azimuth)
// elevation = 10px
// shadowLength = 10 * tan(30deg) = 10 * 0.577 = 5.77px
// x = 0 (light is directly above), y = 5.77px
```

For the common case where the light is directly above and slightly in front:

```javascript
function simpleOffset(elevation, ratio = 0.5) {
  // ratio controls how "angled" the light is
  // 0 = directly above (no offset), 1 = 45 degrees
  return {
    x: 0, // typically 0 or very small for top-down light
    y: elevation * ratio
  };
}
```

### 3.3 Modeling Shadow Spread

CSS `spread` expands or contracts the shadow shape before blur is applied.

**Positive spread**: Enlarges the shadow -- useful for ambient/environmental shadows that should extend in all directions.

**Negative spread**: Shrinks the shadow -- critical for:
- Contact shadows that should be smaller than the element
- One-sided shadows (e.g., bottom-only)
- Tight directional shadows

```
effective_shadow_size = element_size + (2 * spread)
```

A negative spread equal to the blur radius clips the shadow to only show where offset pushes it:

```css
/* Bottom-only shadow */
box-shadow: 0 10px 10px -10px rgba(0,0,0,0.5);
```

### 3.4 Exponential vs Linear Shadow Scaling

**Linear scaling** (blur = k * elevation):
- Simple to implement
- Creates shadows that look too similar at low elevations and too different at high elevations
- Does not match human perception (Weber-Fechner)
- Example: 2px, 4px, 6px, 8px, 10px

**Exponential scaling** (blur = k * 2^elevation or blur = k * elevation^n):
- Matches the logarithmic nature of human perception
- Small steps at low elevations (where perception is most sensitive)
- Larger steps at high elevations (where perception is less sensitive)
- Example: 1px, 2px, 4px, 8px, 16px

**Power curve scaling** (blur = k * elevation^n where 1 < n < 3):
- Offers fine-tuned control between linear and exponential
- n = 1.0: linear
- n = 1.5: gentle curve (good for subtle systems)
- n = 2.0: quadratic (standard recommendation)
- n = 3.0: cubic (dramatic, use for very wide elevation ranges)

```javascript
function scaleShadowValue(step, totalSteps, maxValue, exponent = 2) {
  const t = step / totalSteps; // normalized 0-1
  return maxValue * Math.pow(t, exponent);
}

// 5 steps, max blur 40px, quadratic:
// Step 0: 0.0px
// Step 1: 1.6px
// Step 2: 6.4px
// Step 3: 14.4px
// Step 4: 25.6px
// Step 5: 40.0px
```

### 3.5 Smooth Interpolation Between Shadow Levels

For animating or interpolating between elevation levels, use easing functions to control the transition:

**Cubic bezier easing for shadow parameter interpolation**:

```javascript
// Standard easing curves and their CSS equivalents
const easings = {
  linear:    (t) => t,
  easeIn:    (t) => t * t,                              // cubic-bezier(0.42, 0, 1, 1)
  easeOut:   (t) => t * (2 - t),                        // cubic-bezier(0, 0, 0.58, 1)
  easeInOut: (t) => t < 0.5 ? 2*t*t : -1+(4-2*t)*t,    // cubic-bezier(0.42, 0, 0.58, 1)
};

function interpolateShadow(shadowA, shadowB, progress, easingFn = easings.easeInOut) {
  const t = easingFn(progress);
  return {
    x:       shadowA.x + (shadowB.x - shadowA.x) * t,
    y:       shadowA.y + (shadowB.y - shadowA.y) * t,
    blur:    shadowA.blur + (shadowB.blur - shadowA.blur) * t,
    spread:  shadowA.spread + (shadowB.spread - shadowA.spread) * t,
    opacity: shadowA.opacity + (shadowB.opacity - shadowA.opacity) * t,
  };
}
```

The `smooth-shadow` library by tom2strobl uses custom bezier easing functions to distribute shadow layer parameters, where the sharpness parameter controls the easing curve steepness:
- Lower sharpness = more gradual/mellow shadow distribution
- Higher sharpness = more concentrated/crispy shadow definition

**For generating N intermediate shadow layers between a minimum and maximum**:

```javascript
function generateShadowLayers(config) {
  const {
    layers = 5,
    maxBlur = 40,
    maxOffset = 20,
    baseOpacity = 0.07,
    color = '0, 0, 0',
    exponent = 2, // controls distribution curve
  } = config;

  const shadows = [];
  for (let i = 0; i < layers; i++) {
    const t = (i + 1) / layers; // 0 to 1, excluding 0
    const progress = Math.pow(t, exponent); // eased progress

    const blur = Math.round(maxBlur * progress * 10) / 10;
    const offset = Math.round(maxOffset * progress * 10) / 10;
    const opacity = Math.round(baseOpacity * 1000) / 1000;

    shadows.push(`0 ${offset}px ${blur}px rgba(${color}, ${opacity})`);
  }
  return shadows.join(',\n    ');
}
```

---

## 4. CSS box-shadow Specifics

### 4.1 How CSS box-shadow Rendering Works

The CSS `box-shadow` property has this syntax:

```
box-shadow: [inset?] <x-offset> <y-offset> <blur-radius> [<spread-radius>] <color>
```

**Rendering pipeline**:

1. **Shape determination**: Start with the element's border-box shape (including border-radius)
2. **Spread application**: Expand or contract the shape by the spread-radius value
3. **Position**: Offset the shape by x-offset and y-offset
4. **Blur**: Apply Gaussian blur with standard deviation = blur-radius / 2
5. **Clip**: The shadow is painted BEHIND the element (for outset) or INSIDE (for inset). The element's own area is subtracted from outset shadows.
6. **Composite**: Multiple shadows are composited in reverse declaration order (last declared = painted first/behind)

### 4.2 The Gaussian Blur Implementation

Per the W3C CSS Backgrounds and Borders specification:

> "The resulting shadow must approximate the image that would be generated by applying to the shadow a Gaussian blur with a standard deviation equal to half the blur radius."

**The critical relationship**:
```
sigma (standard deviation) = blur_radius / 2
```

A CSS `box-shadow` with `blur-radius: 10px` produces a Gaussian blur with sigma = 5px.

**How browsers actually implement this**: Browsers do NOT compute a true 2D Gaussian convolution (which would be O(n^2) per pixel for kernel size n). Instead, they use a **triple box blur approximation**:

1. Apply horizontal box blur (pass 1)
2. Apply horizontal box blur (pass 2)
3. Apply horizontal box blur (pass 3)
4. Apply vertical box blur (pass 1)
5. Apply vertical box blur (pass 2)
6. Apply vertical box blur (pass 3)

Three iterations of box blur converge to a "piecewise quadratic function that is quite close to a Gaussian." This is mathematically justified by the Central Limit Theorem -- repeated convolution of uniform distributions approaches a normal distribution.

The Gaussian blur is **separable**: a 2D Gaussian is the product of two 1D Gaussians, so horizontal and vertical passes can be applied independently.

**WebRender (Firefox)**: Takes a more sophisticated approach using analytical evaluation. For unrounded boxes, the blurred result can be computed in closed form using the error function (erf):

```
erf(x) approximately equals 1 - 1/((1 + a1*x + a2*x^2 + a3*x^3 + a4*x^4)^4)
```

This achieves accuracy to 5 * 10^-4, far exceeding 8-bit color precision requirements. Benefits include: shadows can be batched into single draw calls, and the workload is pure floating-point computation ideal for GPU stream processors.

For rounded corners, WebRender subtracts blurred corner regions from the base blurred rectangle, requiring a small numerical integration loop in the shader.

### 4.3 Performance Implications of Multiple Shadow Layers

**CPU cost**: Each shadow layer requires a separate blur pass. Five layers = 5x the blur computation. The Gaussian blur is the most expensive step, scaling roughly quadratically with blur radius (O(blur^2) per pixel with naive implementation, O(blur) with separable optimization).

**Measured performance**:
- Modern laptops: 1-4ms additional paint cost per frame for moderate layered shadows
- Low-end mobile: 8-20ms during rapid scroll with heavy layered shadows
- Recommendation: Keep blur under 20px and limit to 2-3 layers per element on performance-sensitive surfaces

**Optimization strategies**:

1. **Pseudo-element animation**: Place the shadow on a `::after` element and animate only `opacity` (GPU-compositor-friendly):
```css
.card::after {
  content: '';
  position: absolute;
  inset: 0;
  box-shadow: /* complex layered shadow */;
  opacity: 0;
  transition: opacity 0.3s ease;
}
.card:hover::after {
  opacity: 1;
}
```

2. **filter: drop-shadow()**: Can be GPU-accelerated (unlike box-shadow), but does not support spread or inset, and has inconsistent performance across browsers (Safari struggles).

3. **will-change: box-shadow**: Signals the browser to optimize for shadow changes, but use sparingly as it consumes memory.

4. **Reduce layers on mobile**: Use CSS `@media` queries or JavaScript feature detection to serve 2-layer shadows on lower-powered devices and 5-layer shadows on desktop.

### 4.4 Mathematical Relationship Between box-shadow Parameters

The visible extent of a shadow beyond the element's box:

```
visible_extent = max_offset + blur_radius + spread_radius
```

Where max_offset = max(abs(x_offset), abs(y_offset)).

The shadow's visual extent in each direction:

```
extent_right  = x_offset + blur_radius + spread_radius
extent_left   = -x_offset + blur_radius + spread_radius
extent_bottom = y_offset + blur_radius + spread_radius
extent_top    = -y_offset + blur_radius + spread_radius
```

The relationship between blur_radius and visible softness:
- 99.7% of the Gaussian distribution falls within 3 sigma = 1.5 * blur_radius
- Visually, the shadow becomes imperceptible beyond ~1.5x the blur_radius from the edge
- The shadow's color at the edge of the blur_radius is approximately 50% of its peak opacity

---

## 5. Multi-Layered Shadow Techniques

### 5.1 Why 2-4 Shadow Layers Creates More Depth Than 1

A single shadow has a uniform blur profile -- the same softness everywhere. This contradicts physical reality where shadow softness varies with distance from the contact point.

**The fundamental insight**: By stacking N shadows with geometrically increasing blur radii, you approximate the integral of the real penumbra profile.

The number of layers and their effect:

| Layers | Visual Quality | Performance Cost | Recommendation |
|--------|---------------|-----------------|----------------|
| 1      | Flat, artificial | Baseline | Quick prototyping only |
| 2      | Noticeably better -- contact + ambient | ~2x | Minimum for production |
| 3      | Good depth -- contact + key + ambient | ~3x | Recommended default |
| 4-5    | Smooth, realistic gradient | ~4-5x | Premium/desktop |
| 6+     | Diminishing returns | ~6x+ | Rarely justified |

The doubling pattern is key: each successive layer should have roughly double the blur and offset of the previous one. This creates a smooth exponential falloff that matches both the physics and human perception.

### 5.2 The Ambient + Directional Shadow Model

This is the most physically accurate approach to UI shadows, used by Material Design and recommended by Josh Comeau:

**Layer 1 -- Ambient Shadow**:
- Purpose: Simulates environmental/ambient light occlusion
- Offset: None or minimal (0, 0)
- Blur: Large relative to elevation
- Spread: Slightly negative or zero
- Opacity: Low (0.05-0.15)
- Color: Slightly tinted to match environment

**Layer 2 -- Key/Directional Shadow**:
- Purpose: Simulates the primary directional light source
- Offset: Based on light angle and elevation (see Section 3.2)
- Blur: Proportional to elevation (see Section 3.1)
- Spread: Negative (to keep shadow tight)
- Opacity: Medium (0.10-0.25)
- Color: Matched to background hue (see Section 2.4)

**Layer 3 (optional) -- Contact Shadow**:
- Purpose: Simulates the darkening where element meets surface
- Offset: Very small (0-1px)
- Blur: Very small (1-3px)
- Spread: Negative (shadow is smaller than element)
- Opacity: Higher than other layers (0.15-0.30)
- Color: Darkest of all layers

```css
/* Three-layer model example at medium elevation */
.card {
  box-shadow:
    /* Contact shadow */
    0px 0.5px 1px hsl(var(--shadow-color) / 0.20),
    /* Key/directional shadow */
    0px 3px 4px hsl(var(--shadow-color) / 0.15),
    /* Ambient shadow */
    0px 8px 16px hsl(var(--shadow-color) / 0.10);
}
```

### 5.3 How to Split a Shadow into Layers for Realism

**Algorithm for generating N-layer shadows from a target elevation**:

```javascript
function generateRealisticShadow({
  elevation,        // 1-5 scale or pixel value
  layers = 4,       // number of shadow layers
  lightAngle = 180, // degrees, 180 = directly above
  lightHeight = 45, // degrees from horizon
  intensity = 0.5,  // 0-1, overall shadow darkness
  color = '0deg 0% 0%', // HSL shadow color
}) {
  const shadows = [];

  for (let i = 0; i < layers; i++) {
    // Progress through layers: 0 = closest to surface, 1 = furthest
    const t = (i + 1) / layers;

    // Blur increases exponentially through layers
    const blur = elevation * Math.pow(t, 1.5) * 4;

    // Offset increases linearly but scaled by elevation
    const angleRad = lightAngle * Math.PI / 180;
    const heightRad = lightHeight * Math.PI / 180;
    const offsetMagnitude = elevation * t * Math.tan(Math.PI/2 - heightRad);
    const xOffset = offsetMagnitude * Math.sin(angleRad);
    const yOffset = offsetMagnitude * Math.cos(angleRad);

    // Opacity: higher for close layers (contact), lower for far layers (ambient)
    // Use inverse relationship with gentle falloff
    const layerOpacity = intensity * (1 - t * 0.6) / layers;

    shadows.push(
      `${round(xOffset)}px ${round(yOffset)}px ${round(blur)}px hsl(${color} / ${round(layerOpacity)})`
    );
  }

  return shadows.join(', ');
}

function round(n) {
  return Math.round(n * 10) / 10;
}
```

### 5.4 Tobias Ahlin's Shadow Techniques

Tobias Ahlin's seminal blog post "Smoother & Sharper Shadows with Layered box-shadows" established the doubling-pattern technique:

**The core pattern**: Stack 4-6 shadows where each layer doubles the blur and offset of the previous:

```css
.shadow-layered {
  box-shadow:
    0 1px  1px  rgba(0,0,0, 0.12),
    0 2px  2px  rgba(0,0,0, 0.12),
    0 4px  4px  rgba(0,0,0, 0.12),
    0 8px  8px  rgba(0,0,0, 0.12),
    0 16px 16px rgba(0,0,0, 0.12);
}
```

**Key variations Ahlin described**:

**Sharp (decreasing alpha)** -- concentrates darkness near the element:
```css
.shadow-sharp {
  box-shadow:
    0 1px  1px  rgba(0,0,0, 0.25),
    0 2px  2px  rgba(0,0,0, 0.20),
    0 4px  4px  rgba(0,0,0, 0.15),
    0 8px  8px  rgba(0,0,0, 0.10),
    0 16px 16px rgba(0,0,0, 0.05);
}
```

**Diffuse (increasing alpha)** -- spreads darkness outward:
```css
.shadow-diffuse {
  box-shadow:
    0 1px  1px  rgba(0,0,0, 0.08),
    0 2px  2px  rgba(0,0,0, 0.12),
    0 4px  4px  rgba(0,0,0, 0.16),
    0 8px  8px  rgba(0,0,0, 0.20);
}
```

**Ahlin's key insights**:
1. The same total opacity distributed across layers looks smoother than a single shadow
2. Decreasing per-layer alpha as blur increases creates a "sharper" look with strong contact shadow
3. Increasing per-layer alpha as blur increases creates a "softer" look emphasizing ambient occlusion
4. You can decouple blur from offset to independently control shadow reach and perceived direction

### 5.5 Josh Comeau's Shadow Approaches

Josh Comeau's article "Designing Beautiful Shadows in CSS" and his Shadow Palette Generator tool added several important refinements:

**Consistent light source ratio**: All shadows on a page should share the same offset ratio. If horizontal:vertical is 1:2 on one element, it should be 1:2 on all elements. This creates the illusion of a single coherent light source.

**Three-tier elevation system with CSS custom properties**:

```css
:root {
  --shadow-color: 220deg 60% 50%;

  --shadow-elevation-low:
    0.3px 0.5px 0.7px hsl(var(--shadow-color) / 0.34),
    0.4px 0.8px 1px   hsl(var(--shadow-color) / 0.34),
    1px   2px   2.5px hsl(var(--shadow-color) / 0.34);

  --shadow-elevation-medium:
    0.3px 0.5px 0.7px hsl(var(--shadow-color) / 0.36),
    0.8px 1.6px 2px   hsl(var(--shadow-color) / 0.36),
    2px   4px   5px   hsl(var(--shadow-color) / 0.36),
    3.4px 6.7px 8.4px hsl(var(--shadow-color) / 0.36);

  --shadow-elevation-high:
    0.3px 0.5px  0.7px  hsl(var(--shadow-color) / 0.34),
    1.5px 2.9px  3.7px  hsl(var(--shadow-color) / 0.34),
    2.7px 5.4px  6.8px  hsl(var(--shadow-color) / 0.34),
    4.5px 8.9px  11.2px hsl(var(--shadow-color) / 0.34),
    7.1px 14.3px 18px   hsl(var(--shadow-color) / 0.34),
    11px  22px   27.7px hsl(var(--shadow-color) / 0.34);
}

.card       { box-shadow: var(--shadow-elevation-low); }
.dropdown   { box-shadow: var(--shadow-elevation-medium); }
.modal      { box-shadow: var(--shadow-elevation-high); }
```

**Comeau's key innovations**:

1. **Color-matched shadows**: Never use pure black `rgba(0,0,0,x)`. Instead, derive the shadow color from the background hue: same hue, reduced saturation, lower lightness. Example: background `hsl(220, 100%, 80%)` produces shadow color `hsl(220, 60%, 50%)`.

2. **CSS custom property inheritance**: Set `--shadow-color` on a parent container and all child shadows automatically adapt. Change the variable for dark mode, colored sections, etc.

3. **Fractional pixel values**: Use sub-pixel values (0.3px, 0.5px) for the smallest shadow layers to create ultra-fine contact shadows on high-DPI displays.

4. **Shadow Palette Generator**: A tool that generates shadow systems with configurable:
   - Light position (angle and height)
   - Shadow color
   - Number of elevation levels (typically 3)
   - Number of layers per level
   Output is CSS custom properties ready for production use.

---

## 6. Material Design Shadow Reference

Material Design uses a two-light model with 5 elevation levels. These are the actual CSS values:

### Material Design 3 Shadow Values

```css
/* Z1: Cards, search bars */
.z1 {
  box-shadow: 0 1px 4px 0 rgba(0, 0, 0, 0.37);
}

/* Z2: Raised buttons, cards on hover */
.z2 {
  box-shadow:
    0 2px 2px 0 rgba(0, 0, 0, 0.20),   /* Key shadow */
    0 6px 10px 0 rgba(0, 0, 0, 0.30);   /* Ambient shadow */
}

/* Z3: FAB, app bar */
.z3 {
  box-shadow:
    0 11px 7px 0 rgba(0, 0, 0, 0.19),   /* Key shadow */
    0 13px 25px 0 rgba(0, 0, 0, 0.30);  /* Ambient shadow */
}

/* Z4: Navigation drawers, dialogs */
.z4 {
  box-shadow:
    0 14px 12px 0 rgba(0, 0, 0, 0.17),  /* Key shadow */
    0 20px 40px 0 rgba(0, 0, 0, 0.30);  /* Ambient shadow */
}

/* Z5: Modals, bottom sheets */
.z5 {
  box-shadow:
    0 17px 17px 0 rgba(0, 0, 0, 0.15),  /* Key shadow */
    0 27px 55px 0 rgba(0, 0, 0, 0.30);  /* Ambient shadow */
}
```

**Observable patterns in Material Design shadows**:

| Property | Z1 | Z2 | Z3 | Z4 | Z5 | Pattern |
|----------|----|----|----|----|-----|---------|
| Key y-offset | 1 | 2 | 11 | 14 | 17 | Increasing |
| Key blur | 4 | 2 | 7 | 12 | 17 | Increasing |
| Key opacity | 0.37 | 0.20 | 0.19 | 0.17 | 0.15 | Decreasing |
| Ambient y-offset | - | 6 | 13 | 20 | 27 | ~7px steps |
| Ambient blur | - | 10 | 25 | 40 | 55 | ~15px steps |
| Ambient opacity | - | 0.30 | 0.30 | 0.30 | 0.30 | Constant |

Key observations:
- The key shadow opacity DECREASES with elevation (0.37 -> 0.15), matching the physics of opacity falloff with distance
- The ambient shadow opacity STAYS CONSTANT (0.30), since ambient light occlusion is less affected by elevation
- Blur radii increase at different rates for key vs ambient shadows
- The ambient shadow's blur grows roughly 3x faster than the key shadow's blur

---

## 7. Synthesis: Principles for the Ultimate CSS Shadow System

Based on all research above, here are the governing principles:

### Physical Accuracy
1. Shadow blur must increase with elevation (penumbra physics)
2. Shadow offset must relate to a consistent light source angle (trigonometry)
3. Shadow opacity must decrease with elevation (inverse-square falloff)
4. Each shadow should combine ambient + directional components (two-light model)

### Perceptual Correctness
5. Elevation steps should follow exponential/power scaling (Weber-Fechner)
6. Shadow color should match the background hue, not pure black (color science)
7. Multiple layers create more realistic non-uniform blur profiles (penumbra simulation)
8. Light should be assumed from above (visual system prior)

### Technical Excellence
9. Use CSS custom properties for theme-ability and inheritance
10. Limit layers to 3-5 for the performance/quality sweet spot
11. Use sub-pixel values for fine contact shadows on high-DPI screens
12. Provide pseudo-element animation strategy for shadow transitions
13. Scale down layer count on mobile for performance

### Mathematical Foundation
14. Blur scaling: `blur = maxBlur * (elevation / maxElevation)^exponent` where exponent is 1.5-2.5
15. Offset scaling: `offset = elevation * tan(lightAngle) * direction`
16. Opacity scaling: `opacity = baseOpacity / (1 + k * elevation)` or linearly decreasing
17. Layer distribution: geometric series (1, 2, 4, 8, 16) or eased interpolation
18. Spread: negative at low elevations (contact), zero at high elevations (ambient)

---

## Sources

### Physics of Light and Shadow
- [Umbra, penumbra and antumbra - Wikipedia](https://en.wikipedia.org/wiki/Umbra,_penumbra_and_antumbra)
- [Umbras and Penumbras - University of Illinois Physics](https://van.physics.illinois.edu/ask/listing/2068)
- [PCSS: Percentage-Closer Soft Shadows - NVIDIA](https://developer.download.nvidia.com/shaderlibrary/docs/shadow_PCSS.pdf)
- [Distance Field Soft Shadows - Unreal Engine Documentation](https://dev.epicgames.com/documentation/en-us/unreal-engine/distance-field-soft-shadows-in-unreal-engine)
- [Hard and Soft Light - Wikipedia](https://en.wikipedia.org/wiki/Hard_and_soft_light)

### Perceptual Science
- [Weber-Fechner Law - Wikipedia](https://en.wikipedia.org/wiki/Weber%E2%80%93Fechner_law)
- [Weber's Law and Fechner's Law - NYU Course Notes](https://www.cns.nyu.edu/~msl/courses/0044/handouts/Weber.pdf)
- [Depth Cues in the Human Visual System - University of Washington](https://www.hitl.washington.edu/projects/knowledge_base/virtual-worlds/EVE/III.A.1.c.DepthCues.html)
- [Depth Perception - Wikipedia](https://en.wikipedia.org/wiki/Depth_perception)
- [Perception, Cognition and Reasoning about Shadows](https://www.tandfonline.com/doi/full/10.1080/13875868.2017.1377204)
- [Shadows and Illusions - Scientific American](https://www.scientificamerican.com/article/shadows-and-illusions/)
- [Shadow-based Illusion of Depth and Transparency - ACM](https://dl.acm.org/doi/abs/10.1145/3342350)

### Shadow Color Science
- [Color Theory Part 9: The Anatomy of Shadows - Muddy Colors](https://www.muddycolors.com/2022/07/color-theory-part-9-the-anatomy-of-shadows/)
- [Colored Shadows - Exploratorium](https://www.exploratorium.edu/snacks/colored-shadows)
- [The Dimensions of Colour - Shadow, Penumbra, Reflected Light](http://www.huevaluechroma.com/023.php)

### CSS Technical References
- [box-shadow - MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/box-shadow)
- [W3C CSS Backgrounds and Borders - box-shadow blur radius definition](https://www.w3.org/Style/CSS/Tracker/issues/131)
- [What does a blur radius mean? - David Baron](https://dbaron.org/log/20110225-blur-radius)
- [Drawing CSS Box Shadows in WebRender - Patrick Walton](https://pcwalton.github.io/_posts/2015-12-21-drawing-css-box-shadows-in-webrender.html)
- [CSS Paint Times and Page Render Weight - web.dev](https://web.dev/articles/css-paint-times)

### Multi-Layer Shadow Techniques
- [Smoother & Sharper Shadows with Layered box-shadows - Tobias Ahlin](https://tobiasahlin.com/blog/layered-smooth-box-shadows/)
- [Designing Beautiful Shadows in CSS - Josh W. Comeau](https://www.joshwcomeau.com/css/designing-shadows/)
- [Shadow Palette Generator - Josh W. Comeau](https://www.joshwcomeau.com/shadow-palette/)
- [How to Animate box-shadow with Silky Smooth Performance - Tobias Ahlin](https://tobiasahlin.com/blog/how-to-animate-box-shadow/)
- [smooth-shadow - GitHub (tom2strobl)](https://github.com/tom2strobl/smooth-shadow)
- [Create Smooth and Realistic Shadows in CSS - Ben Gammon](https://bengammon.co.uk/smooth-realistic-shadows-in-css/)

### Design Systems
- [Material Design 2: Elevation](https://m2.material.io/design/environment/elevation.html)
- [Material Design 2: Light and Shadows](https://m2.material.io/design/environment/light-shadows.html)
- [Material Design 3: Applying Elevation](https://m3.material.io/styles/elevation/applying-elevation)
- [Material Design 3 box-shadow CSS Values](https://studioncreations.com/blog/material-design-3-box-shadow-css-values/)
- [Ambient Occlusion - Wikipedia](https://en.wikipedia.org/wiki/Ambient_occlusion)
- [Understanding Ambient Occlusion - Pluralsight](https://www.pluralsight.com/resources/blog/software-development/understanding-ambient-occlusion)

### Shadow Offset Trigonometry
- [Box-Shadows Trigonometry - Joe Czubiak](https://joeczubiak.com/box-shadows/)
- [Shadow Length Calculator - Calculator Academy](https://calculator.academy/shadow-length-calculator/)

### Performance
- [How box-shadow and transition Impact Performance in Hybrid Mobile Apps](https://medium.com/@emadfanaeian/how-box-shadow-and-transition-impact-performance-in-hybrid-mobile-apps-b5973087a4b8)
- [CSS Box Shadow Animation Performance - SitePoint](https://www.sitepoint.com/css-box-shadow-animation-performance/)
- [Box Shadow Performance Killer - Mr George Gray](https://mrgeorgegray.com/blog/box-shadow-performance)
