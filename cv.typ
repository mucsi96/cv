// Entry point. Build with `npm run build` (or `npm run build -- --variant <name>`).
#import "template.typ": cv

#cv(yaml(sys.inputs.at("data", default: "cv.yaml")))
