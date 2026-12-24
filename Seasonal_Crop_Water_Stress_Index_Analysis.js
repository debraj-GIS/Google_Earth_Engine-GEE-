// Add hydroshed besins 8 Level
var hydrobesin = ee.FeatureCollection("WWF/HydroSHEDS/v1/Basins/hybas_5")

// Add a point for filter a besin polygon
var geometry = ee.Geometry.Point([86.90305114846012, 22.847480577857805])
var aoi = hydrobesin.filterBounds(geometry)

// print aoi info
print(aoi.getInfo())

// Load modis data for ET & PT
// Summer Season
var modis_summer = ee.ImageCollection("MODIS/061/MOD16A2GF")
          .select('ET', 'PET')
          .filterDate('2020', '2026')
          .filter(ee.Filter.calendarRange(5, 7, 'month'));

// Winter Season
var modis_winter = ee.ImageCollection("MODIS/061/MOD16A2GF")
          .select('ET', 'PET')
          .filterDate('2020', '2026')
          .filter(ee.Filter.calendarRange(12, 2, 'month'));

print(modis_summer)
print(modis_winter)

// Function for calculate Crop Water Stress Index
// Summer Season
var cwsi_summer = modis_summer.map(function(img){
  var eq = img.expression('1-(et/pet)',{
    'et' : img.select('ET').multiply(0.1),
    'pet' : img.select('PET').multiply(0.1)
  });
  return eq.rename('CWSI_Summer')
  .copyProperties(img, ['system:2024', 'system:2026'])
});

// Winter Season
var cwsi_winter = modis_winter.map(function(img){
  var eq = img.expression('1-(et/pet)',{
    'et' : img.select('ET').multiply(0.1),
    'pet' : img.select('PET').multiply(0.1)
  });
  return eq.rename('CWSI_Winter')
  .copyProperties(img, ['system:2024', 'system:2026'])
});

print(cwsi_winter)

// Calculate Average Crop Water Stress Index
// Summer Season
var mean_cwsi_summer = cwsi_summer.mean()
                                  .clip(aoi)
                    
var mean_cwsi_winter = cwsi_winter.mean()
                                  .clip(aoi)                  
                    
// Load Modis Land Cover data for mask only crop field 
var modis_lc = ee.ImageCollection("MODIS/061/MCD12Q1")
                 .filterDate('2020', '2026')
                 .select('LC_Type1')
                 .mode()
                 .eq(12)
                 .clip(aoi)
                 
var cwsi_summer_crop = mean_cwsi_summer.updateMask(modis_lc)
var cwsi_winter_crop = mean_cwsi_winter.updateMask(modis_lc)

// Display Layers
// Summer Season visual parameter
var cwsi_vis_summer = {
  "opacity":1,"bands":["CWSI_Summer"],
  "min":0.46100237119354637,
  "max":0.8264380359293906,
  "palette":["006837",
              "78c679",
              "ffffbf",
              "fdae61",
              "d7191c"]};

// Winter Season visual parameter
var cwsi_vis_winter = {
  "opacity":1,"bands":["CWSI_Winter"],
  "min":0.46100237119354637,
  "max":0.8264380359293906,
  "palette":["006837",
              "78c679",
              "ffffbf",
              "fdae61",
              "d7191c"]};

Map.addLayer(cwsi_summer_crop, cwsi_vis_summer, "Crop Water Stress Index(Summer)")
Map.addLayer(cwsi_winter_crop, cwsi_vis_winter, "Crop Water Stress Index(winter)")

Map.addLayer(aoi.style({color:'Black', width : 2, fillColor:'00000000'}),{}, "Rupnarayan River Besin")





// Map Heading
var title = ui.Label({
  value: 'CROP WATER STRESS INDEX MAP OF THE RUPNARAYAN RIVER BASIN\nFOR THE WINTER SEASON (DEC–FEB)',
  style: {
    fontWeight: 'bold',
    fontSize: '20px',
    textAlign: 'center',
    whiteSpace: 'pre',
    stretch: 'horizontal',
    color: 'black',
    backgroundColor: 'white',
    padding: '10px'
  }
});

Map.add(ui.Panel({
  widgets: [title],
  style: {
    position: 'top-center',
    stretch: 'horizontal'
  }
}));


// CWSI LEGEND
var legend = ui.Panel({
  style: {
    position: 'bottom-right',
    padding: '25px',
    backgroundColor: 'white'
  }
});

// Legend heading
var legendTitle = ui.Label({
  value: 'CWSI LEGEND',
  style: {
    fontWeight: 'bold',
    fontSize: '30px',
    margin: '0 0 8px 0'
  }
});

legend.add(legendTitle);

// Color palette and labels
var palette = [
  '006837',
  '78c679',
  'ffffbf',
  'fdae61',
  'd7191c'
];

var labels = [
  'Low Stress',
  'Mild Stress',
  'Moderate Stress',
  'High Stress',
  'Very High Stress'
];

// Create legend rows
for (var i = 0; i < palette.length; i++) {

  var colorBox = ui.Label({
    style: {
      backgroundColor: '#' + palette[i],
      padding: '8px',
      margin: '0 8px 4px 0'
    }
  });

  var description = ui.Label({
    value: labels[i],
    style: {
      fontSize: '20px',
      margin: '0 0 8px 0'
    }
  });

  var row = ui.Panel({
    widgets: [colorBox, description],
    layout: ui.Panel.Layout.Flow('horizontal')
  });

  legend.add(row);
}

Map.add(legend);









