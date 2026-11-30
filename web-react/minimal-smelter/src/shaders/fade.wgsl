// Fades its child in or out. Smelter has no opacity of its own, so this shader
// multiplies the child's colour by an opacity that it works out from the frame's
// time: the fade runs smoothly on every frame while the scene stays the same.

// The header that Smelter expects in every shader.
struct VertexInput {
    @location(0) position: vec3<f32>,
    @location(1) tex_coords: vec2<f32>,
}

struct VertexOutput {
    @builtin(position) position: vec4<f32>,
    @location(0) tex_coords: vec2<f32>,
}

struct BaseShaderParameters {
    plane_id: i32,
    time: f32,
    output_resolution: vec2<u32>,
    texture_count: u32,
}

@group(0) @binding(0) var texture: texture_2d<f32>;
@group(2) @binding(0) var sampler_: sampler;
var<immediate> base_params: BaseShaderParameters;

// Set from the Fade component; times are in seconds, like base_params.time.
struct FadeParams {
    start: f32,
    duration: f32,
    // 1 to fade in, 0 to fade out.
    visible: f32,
    // Pads the struct to 16 bytes.
    unused: f32,
}

@group(1) @binding(0) var<uniform> fade: FadeParams;

@vertex
fn vs_main(input: VertexInput) -> VertexOutput {
    var output: VertexOutput;
    output.position = vec4(input.position, 1.0);
    output.tex_coords = input.tex_coords;
    return output;
}

@fragment
fn fs_main(input: VertexOutput) -> @location(0) vec4<f32> {
    // No child to draw.
    if (base_params.plane_id < 0) {
        return vec4(0.0);
    }

    let progress = smoothstep(0.0, 1.0, (base_params.time - fade.start) / fade.duration);
    let opacity = mix(1.0 - progress, progress, fade.visible);
    return textureSample(texture, sampler_, input.tex_coords) * opacity;
}
