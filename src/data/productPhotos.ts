/* ============================================================================
   Real product photos (optional)
   ----------------------------------------------------------------------------
   The showroom carousels show studio renders of the 3D models by default.
   To use real photos instead, put licensed images (for example from the
   brand's official dealer media kit) in `public/products/` and list them here.
   Key format: `${brandId}-${kind}`

     brandId: tcl (Apex carries TCL only)
     kind:    wall | window | floor | cassette | ducted | vrf | packaged

   Example:
     'tcl-wall': '/products/tcl-wall.webp',

   Use a transparent or plain light background, about 900 × 675 px.
   Any product without a photo keeps its rendered image.
   ============================================================================ */

export const PRODUCT_PHOTOS: Partial<Record<string, string>> = {
  // The floor-standing card uses the 3D render of the TCL tower: the photo
  // that was here (public/products/tcl-floor.jpg) was not a TCL product shot.
  // 'tcl-floor': '/products/tcl-floor.webp',
  // 'tcl-wall': '/products/tcl-wall.webp',
};

export function productPhoto(brandId: string, kind: string): string | undefined {
  return PRODUCT_PHOTOS[`${brandId}-${kind}`];
}
