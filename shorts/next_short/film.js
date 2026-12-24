// 9. YOUR SHORT — replace this block with your film.
    //    Use: applyLightingPreset(sc, 'night_warm_church' | 'rain_moody' | 'day_plaza')
    //         edisonString(sc, {...}), weatheredStoneMat / adobeWallMat,
    //         attachAccessories(actor, { necklace:'cross', glasses:true, stole, satchel })
    //         window.setCharacterVersion('Rick Version' | 'Ton Version')
    //    Houses & facilities (v15, all cached & deterministic):
    //      const ext = makeSet('bahayKubo'); // or bahayNaBato | modernBahay | bungalow | townhouse | resthouse | barangay
    //      const int = makeSet('bahayKubo', { layer: 'interior' });
    //      walkTo(actor, ext.routes.approach, t, { speed: 1.6 }); // walks gate -> front door
    const sc = new THREE.Scene();
    applyLightingPreset(sc, 'day_plaza');
    const a = addActor(sc, 'mangJose', 0, 0);
    attachAccessories(a, { necklace: 'cross' });
    let _nextT = 0;
    function renderAt(t) {
      _nextT = t; hideCast(); a.root.visible = true;
      a.play({ view: 'front', pose: 'stand', action: 'wave', expr: 'hopeful', t });
      setCineCam([0.2, 1.5, 3.6], [0.1, 1.45, 3.2], [0, 1.1, -0.6], [0, 1.1, -0.6], 0.45, { fov0: 48, fov1: 46, t });
      renderer.render(sc, camera);
    }
    window.__renderFrameAt = (s) => renderAt(s);
    window.seek = (s) => { _nextT = s; renderAt(s); };
