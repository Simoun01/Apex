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
  // Real photograph supplied by Apex — the floor-standing tower in a living room.
  'tcl-floor': '/products/tcl-floor.jpg',
  // 'tcl-wall': '/products/tcl-wall.webp',
};

export function productPhoto(brandId: string, kind: string): string | undefined {
  return PRODUCT_PHOTOS[`${brandId}-${kind}`];
}
