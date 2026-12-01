(()=>{
const T=window.THREE;

// Bake stationary parts into one draw per material, keeping the sails as separate meshes.
function batchMeshes(root, exclude=new Set()) {
  root.updateMatrixWorld(true);
  const inverse=root.matrixWorld.clone().invert(), groups=new Map();
  function visit(node) {
    if(exclude.has(node))return;
    if(node.isMesh&&!Array.isArray(node.material)){
      const material=node.material, names=Object.keys(node.geometry.attributes).sort().join(',');
      const key=material.id+':'+names;
      if(!groups.has(key))groups.set(key,{material,names:names.split(','),objects:[]});
      groups.get(key).objects.push(node);
    }
    for(const child of node.children)visit(child);
  }
  visit(root);
  for(const {material,names,objects} of groups.values()){
    if(objects.length<2)continue;
    const pieces=objects.map((mesh)=>{
      const geo=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();
      return geo.applyMatrix4(inverse.clone().multiply(mesh.matrixWorld));
    });
    const merged=new T.BufferGeometry();
    for(const name of names){
      const length=pieces.reduce((count,geo)=>count+geo.getAttribute(name).array.length,0);
      const values=new Float32Array(length);
      let index=0;
      for(const geo of pieces){
        const data=geo.getAttribute(name).array;
        values.set(data,index);index+=data.length;
      }
      merged.setAttribute(name,new T.BufferAttribute(values,pieces[0].getAttribute(name).itemSize));
    }
    merged.computeBoundingSphere();
    for(const object of objects)object.removeFromParent();
    for(const geo of pieces)geo.dispose();
    root.add(new T.Mesh(merged,material));
  }
}

window.CW.batchMeshes=batchMeshes;
})();
